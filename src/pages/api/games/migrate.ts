import type { APIRoute } from 'astro'
import { Timestamp } from 'firebase-admin/firestore'
import { firestore, getOrCreateUserForPartialSessionEmail, getSession, makeOrUpdateSession, type User } from '../../../lib/game-saving/account'
import { isValidEmail } from '../../../lib/game-saving/email'
import { assessCaptcha } from '../../../lib/recaptcha-server'
import { maxSprigSourceBytes } from '../../../lib/utils/github-raw'
import { isSameOriginRequest } from '../../../lib/utils/request'

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	let partialSessionEmail: string | null
	let recaptchaToken: string | undefined
	let games: { name: string, code: string }[]
	try {
		const body = await request.json()

		if (body.partialSessionEmail && (typeof body.partialSessionEmail !== 'string' || !isValidEmail(body.partialSessionEmail))) throw 'Invalid email'
		partialSessionEmail = body.partialSessionEmail
		recaptchaToken = typeof body.recaptchaToken === 'string' ? body.recaptchaToken : undefined

		if (!Array.isArray(body.games)) throw 'Games must be an array'
		games = body.games
		if (games.length === 0 || games.length > 100) throw 'Invalid number of games'
		let totalBytes = 0
		for (const game of games) {
			if (typeof game.name !== 'string' || game.name.length > 200) throw 'Invalid game name'
			if (typeof game.code !== 'string') throw 'Invalid game code'
			const bytes = new TextEncoder().encode(game.code).byteLength
			if (bytes > maxSprigSourceBytes) throw 'Game is too large'
			totalBytes += bytes
		}
		if (totalBytes > maxSprigSourceBytes * 5) throw 'Migration is too large'
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}

	const session = await getSession(cookies)
	let user: User
	let unprotected: boolean
	if (session?.session.full) {
		user = session.user
		unprotected = false
	} else if (partialSessionEmail) {
		if (!recaptchaToken) return new Response('Captcha is required', { status: 400 })
		try {
			if (await assessCaptcha(recaptchaToken, 'MIGRATE_GAME') < 0.3) return new Response('Captcha score too low', { status: 400 })
		} catch {
			return new Response('Invalid captcha', { status: 400 })
		}
		const partialUser = await getOrCreateUserForPartialSessionEmail(partialSessionEmail, session)
		if (!partialUser) return new Response('An account with this email already exists. Please log in.', { status: 403 })

		user = partialUser
		unprotected = true
		if (!session) await makeOrUpdateSession(cookies, user.id, 'email')
	} else {
		return new Response('Unauthorized', { status: 401 })
	}

	const gameIds: Record<string, string> = {}
	const batch = firestore.batch()
	for (const game of games) {
		const gameRef = firestore.collection('games').doc()
		batch.set(gameRef, {
			ownerId: user.id,
			createdAt: Timestamp.now(),
			modifiedAt: Timestamp.now(),
			unprotected,
			name: game.name,
			code: game.code
		})
		gameIds[game.name] = gameRef.id
	}
	await batch.commit()
	return new Response(JSON.stringify(gameIds), { status: 200 })
}
