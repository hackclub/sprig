import type { APIRoute } from 'astro'
import { getUserByEmail, makeLoginCode, makeUser } from '../../../lib/game-saving/account'
import { isValidEmail, loginCodeTemplate, mail } from '../../../lib/game-saving/email'
import { assessCaptcha } from '../../../lib/recaptcha-server'
import { getClientIp, isSameOriginRequest } from '../../../lib/utils/request'
import { createRateLimiter } from '../../../lib/utils/rate-limit'

const emailIpLimiter = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 })
const emailRecipientLimiter = createRateLimiter({ limit: 3, windowMs: 10 * 60 * 1000 })

export const POST: APIRoute = async ({ request }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })

	let email: string
	let recaptchaToken: string
	try {
		const body = await request.json()
		if (typeof body.email !== 'string' || !isValidEmail(body.email)) throw 'Missing/invalid email'
		if (typeof body.recaptchaToken !== 'string' || !body.recaptchaToken || body.recaptchaToken.length > 4096)
			throw 'Missing/invalid captcha token'
		email = body.email
		recaptchaToken = body.recaptchaToken
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}

	const recipient = email.toLowerCase()
	if (!emailIpLimiter(getClientIp(request)) || !emailRecipientLimiter(recipient))
		return new Response('Too many login code requests. Try again later.', { status: 429 })

	try {
		if (await assessCaptcha(recaptchaToken, 'LOGIN_EMAIL') < 0.3)
			return new Response('Captcha score too low', { status: 400 })
	} catch {
		return new Response('Captcha validation failed', { status: 400 })
	}

	try {
		const user = await getUserByEmail(email) ?? await makeUser(email, null)
		const code = await makeLoginCode(user.id)
		await mail(user.email, loginCodeTemplate(code))
		return new Response(JSON.stringify({}), { status: 200 })
	} catch (error) {
		console.error('Error attempting to send login code:', error)
		return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 })
	}
}
