import type { APIRoute } from 'astro'
import bcrypt from 'bcryptjs'
import { getGame, getSession } from '../../../lib/game-saving/account'
import { getClientIp, isSameOriginRequest } from '../../../lib/utils/request'
import { createRateLimiter } from '../../../lib/utils/rate-limit'

const roomPasswordLimiter = createRateLimiter({ limit: 10, windowMs: 5 * 60 * 1000 })

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	const session = await getSession(cookies)
	if (!session) return new Response('Unauthorized', { status: 401 })

	let roomId: string
	let password: string
	try {
		const body = await request.json()
		if (typeof body.roomId !== 'string' || !body.roomId || body.roomId.length > 128) throw 'Missing/invalid room id'
		roomId = body.roomId
		if (typeof body.password !== 'string' || body.password.length > 256) throw 'Missing/invalid room password'
		password = body.password
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}

	if (!roomPasswordLimiter(`${getClientIp(request)}:${roomId}`))
		return new Response('Too many password attempts. Try again later.', { status: 429 })

	const game = await getGame(roomId)
	if (!game) return new Response('Room does not exist', { status: 404 })
	// The client needs the game document, but never needs the password hash.
	const { password: _password, ...publicGame } = game
	if (game.password === '' && password === '') return new Response(JSON.stringify({ game: publicGame }), { status: 200 })
	if (game.password && bcrypt.compareSync(password, game.password))
		return new Response(JSON.stringify({ game: publicGame }), { status: 200 })
	return new Response('Incorrect password', { status: 401 })
}
