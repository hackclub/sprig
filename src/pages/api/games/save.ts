import type { APIRoute } from 'astro'
import { Timestamp } from 'firebase-admin/firestore'
import { getGame, getSession, setDocument, updateDocument } from '../../../lib/game-saving/account'
import { canEditGame } from '../../../lib/game-saving/auth'
import { maxSprigSourceBytes } from '../../../lib/utils/github-raw'
import { isSameOriginRequest } from '../../../lib/utils/request'

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	let code: string
	let gameId: string
	let tutorialName: string | undefined
	try {
		const body = await request.json()
		if (typeof body.code !== 'string') throw 'Missing/invalid code'
		code = body.code
		if (typeof body.gameId !== 'string') throw 'Missing/invalid game id'
		gameId = body.gameId
		tutorialName = typeof body.tutorialName === 'string' ? body.tutorialName : undefined
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}
	if (new TextEncoder().encode(code).byteLength > maxSprigSourceBytes) return new Response('Game is too large', { status: 413 })

	const game = await getGame(gameId)
	if (!game) return new Response('Game does not exist', { status: 404 })

	const session = await getSession(cookies)
	if (!session) return new Response('Unauthorized', { status: 401 })
	if (!canEditGame(game, session)) return new Response(`Can't edit a game you don't own`, { status: 403 })

	const trackingId = session.user.id
	const trackingType = 'user'
	const trackingDate = new Date().toDateString()

	await updateDocument('games', gameId, {
		code,
		modifiedAt: Timestamp.now(),
		tutorialName: tutorialName ?? null
	});
	await setDocument('daily-edits', `${trackingId}-${trackingDate}`, {
		type: trackingType,
		id: trackingId,
		date: Timestamp.now()
	});

	return new Response(JSON.stringify({}), { status: 200 })
}
