import type { APIRoute } from 'astro'
import { getGame, getSession, updateDocument } from '../../../lib/game-saving/account'
import { canEditGame } from '../../../lib/game-saving/auth'
import { getClientIp, isSameOriginRequest } from '../../../lib/utils/request'
import { createRateLimiter } from '../../../lib/utils/rate-limit'
import bcrypt from 'bcryptjs'

const passwordLimiter = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 })

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	let roomId: string
	let password: string
	try {
		const body = await request.json()
		if (typeof body.roomId !== 'string' || !body.roomId || body.roomId.length > 128) throw 'Missing/invalid room id'
		roomId = body.roomId
		if (typeof body.password !== 'string' || body.password.length > 256) throw 'Missing/invalid room status'
		password = body.password
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}

	const game = await getGame(roomId)
	if (!game) return new Response('Room does not exist', { status: 404 })

	if (!passwordLimiter(getClientIp(request))) return new Response('Too many password changes. Try again later.', { status: 429 })

	const session = await getSession(cookies)
	if (!session) return new Response('Unauthorized', { status: 401 })
	if (!canEditGame(game, session)) return new Response(`Can't open a room you don't own`, { status: 403 })
	const hashedPassword = password.length == 0 ? "" : bcrypt.hashSync(password, 10)

	await updateDocument('games', roomId, {
		password: hashedPassword
	});

	return new Response(JSON.stringify({}), { status: 200 })
}
