import type { APIRoute } from 'astro'
import { Timestamp } from 'firebase-admin/firestore'
import { findDocument, firestore, getSession, getUserByEmail, makeOrUpdateSession, updateDocument } from '../../../lib/game-saving/account'
import { DevEmail } from '../../../lib/game-saving/auth-helper'
import { getLoginAttemptState, isLoginCodeExpired } from '../../../lib/game-saving/auth'
import { isValidEmail } from '../../../lib/game-saving/email'
import { assessCaptcha } from '../../../lib/recaptcha-server'
import { sha256Hash } from '../../../lib/utils/hash'
import { getClientIp, isSameOriginRequest } from '../../../lib/utils/request'
import { createRateLimiter } from '../../../lib/utils/rate-limit'

const codeIpLimiter = createRateLimiter({ limit: 30, windowMs: 10 * 60 * 1000 })
const codeRecipientLimiter = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 })

const positiveInteger = (value: string | undefined, fallback: number): number => {
	const parsed = Number(value)
	return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	const session = await getSession(cookies)

	let code: string
	let email: string | null
	let recaptchaToken: string
	try {
		const body = await request.json()
		if (body.email !== undefined && body.email !== null && (typeof body.email !== 'string' || !isValidEmail(body.email)))
			throw 'Missing/invalid email'
		email = body.email ?? null
		if (!session && !email) throw 'Missing/invalid email'

		if (typeof body.code !== 'string') throw 'Missing/invalid code'
		const trimmed = body.code.replace(/[^0-9]/g, '')
		if (trimmed.length !== 6 && email !== DevEmail) throw 'Code must be 6 digits long'
		code = trimmed
		if (typeof body.recaptchaToken !== 'string' || !body.recaptchaToken || body.recaptchaToken.length > 4096)
			throw 'Missing/invalid captcha token'
		recaptchaToken = body.recaptchaToken
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}

	const recipient = email?.toLowerCase() ?? session?.user.id ?? 'unknown'
	if (!codeIpLimiter(getClientIp(request)) || !codeRecipientLimiter(recipient))
		return new Response('Too many login attempts. Try again later.', { status: 429 })

	try {
		if (await assessCaptcha(recaptchaToken, 'LOGIN_CODE') < 0.3)
			return new Response('Captcha score too low', { status: 400 })
	} catch {
		return new Response('Captcha validation failed', { status: 400 })
	}

	const user = email ? await getUserByEmail(email) : session?.user
	if (!user) return new Response('Invalid email or session', { status: 401 })

	const now = Timestamp.now()
	const nowMillis = now.toMillis()
	const attemptState = getLoginAttemptState(user.failedLoginAttempts, user.lockoutUntil, nowMillis)
	if (attemptState.lockoutRemainingMs > 0) {
		const lockoutMinutes = Math.ceil(attemptState.lockoutRemainingMs / 60000)
		return new Response(`Account locked. Try again in ${lockoutMinutes} minute(s).`, { status: 429 })
	}
	if (attemptState.shouldReset) {
		await updateDocument('users', user.id, { failedLoginAttempts: 0, lockoutUntil: null })
	}

	if (email === DevEmail && code === process.env.DEV_CODE) {
		await updateDocument('users', user.id, { failedLoginAttempts: 0, lockoutUntil: null })
		await makeOrUpdateSession(cookies, user.id, 'code')
		return new Response(JSON.stringify({ user }), { status: 200 })
	}

	const codeHash = await sha256Hash(code)
	const codes = await findDocument('loginCodes', [
		['codeHash', '==', codeHash],
		['userId', '==', user.id]
	], 1)
	const codeDocument = codes.empty || !Array.isArray(codes.docs) ? null : codes.docs[0]
	const expiresAt = codeDocument?.data()?.expiresAt
	const validCode = codeDocument && !isLoginCodeExpired(expiresAt, nowMillis)
	if (codeDocument && !validCode) await codeDocument.ref.delete()

	if (!validCode) {
		const maxAttempts = positiveInteger(process.env.MAX_ATTEMPTS, 3)
		const lockoutDurationMs = positiveInteger(
			process.env.PUBLIC_LOCKOUT_DURATION_MS ?? process.env.LOCKOUT_DURATION_MS,
			900000
		)
		// Increment inside a transaction so concurrent failures cannot under-count.
		const outcome = await firestore.runTransaction(async (tx): Promise<{ locked: boolean; remainingMs: number }> => {
			const ref = firestore.collection('users').doc(user.id)
			const snap = await tx.get(ref)
			const data = snap.data() ?? {}
			const current = getLoginAttemptState(data.failedLoginAttempts, data.lockoutUntil, nowMillis)
			if (current.lockoutRemainingMs > 0) return { locked: true, remainingMs: current.lockoutRemainingMs }
			const attempts = current.failedLoginAttempts + 1
			if (attempts >= maxAttempts) {
				tx.update(ref, {
					failedLoginAttempts: attempts,
					lockoutUntil: Timestamp.fromMillis(nowMillis + lockoutDurationMs)
				})
				return { locked: true, remainingMs: lockoutDurationMs }
			}
			tx.update(ref, { failedLoginAttempts: attempts, lockoutUntil: null })
			return { locked: false, remainingMs: 0 }
		})
		if (outcome.locked) {
			const minutes = Math.ceil(outcome.remainingMs / 60000)
			return new Response(`Too many attempts. Account locked for ${minutes} minute(s).`, { status: 429 })
		}
		return new Response('Invalid login code', { status: 401 })
	}

	await updateDocument('users', user.id, { failedLoginAttempts: 0, lockoutUntil: null })
	await makeOrUpdateSession(cookies, user.id, 'code')

	const snap = await findDocument('loginCodes', ['userId', '==', user.id])
	await Promise.all(snap.docs.map((doc: any) => doc.ref.delete()))
	return new Response(JSON.stringify({ user }), { status: 200 })
}
