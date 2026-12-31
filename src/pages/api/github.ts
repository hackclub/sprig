import type { APIRoute } from 'astro'
import { getSession } from '../../lib/game-saving/account'
import { resolveGithubOperation } from '../../lib/game-saving/github-operation-server'
import { githubCredentialMatchesUser, githubApiOrigin, isGithubOperation, isSameOriginRequest } from '../../lib/game-saving/github-transport'

const maxOperationBodyBytes = 8 * 1024 * 1024

const readBody = async (request: Request): Promise<ArrayBuffer | null> => {
	const declared = Number(request.headers.get('content-length'))
	if (Number.isFinite(declared) && declared > maxOperationBodyBytes) return null
	if (!request.body) return new ArrayBuffer(0)
	const reader = request.body.getReader()
	const chunks: Uint8Array[] = []
	let total = 0
	while (true) {
		const { done, value } = await reader.read()
		if (done) break
		total += value.byteLength
		if (total > maxOperationBodyBytes) {
			await reader.cancel()
			return null
		}
		chunks.push(value)
	}
	const body = new Uint8Array(total)
	let offset = 0
	for (const chunk of chunks) {
		body.set(chunk, offset)
		offset += chunk.byteLength
	}
	return body.buffer
}

const jsonError = (message: string, status: number): Response => new Response(JSON.stringify({ message }), {
	status,
	headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
})

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return jsonError('Cross-origin request blocked', 403)
	const accessToken = cookies.get('githubSession')?.value
	if (!accessToken) return jsonError('GitHub authorization required', 401)
	const session = await getSession(cookies)
	const authorizedUser = cookies.get('githubUserId')?.value
	if (!session?.session.full || !githubCredentialMatchesUser(authorizedUser, session.user.id))
		return jsonError('GitHub authorization does not belong to this user', 403)

	const body = await readBody(request)
	if (body === null) return jsonError('Request body is too large', 413)
	let operation: unknown
	let params: unknown
	try {
		const payload = JSON.parse(new TextDecoder().decode(body))
		if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Invalid operation')
		operation = payload.operation
		params = payload.params ?? {}
		if (!isGithubOperation(operation) || !params || typeof params !== 'object' || Array.isArray(params))
			throw new Error('Invalid operation')
	} catch {
		return jsonError('Invalid GitHub operation', 400)
	}

	try {
		// Derive the identity from the HttpOnly credential; never trust a browser-supplied owner or author.
		const userResponse = await fetch(`${githubApiOrigin}/user`, {
			headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
			redirect: 'manual',
			signal: AbortSignal.timeout(10_000)
		})
		if (userResponse.status >= 300 && userResponse.status < 400) return jsonError('GitHub redirected the request', 502)
		if (!userResponse.ok) {
			return new Response(userResponse.body, {
				status: userResponse.status,
				headers: {
					'Content-Type': userResponse.headers.get('content-type') ?? 'application/json',
					'Cache-Control': 'no-store'
				}
			})
		}
		const user = await userResponse.json()
		if (!user || typeof user.login !== 'string' || !/^[a-zA-Z0-9-]{1,39}$/.test(user.login))
			return jsonError('Invalid GitHub user response', 502)
		return await resolveGithubOperation({
			operation,
			params: params as Record<string, unknown>,
			user,
			accessToken
		})
	} catch (error) {
		console.error('GitHub operation failed:', error)
		return jsonError('GitHub operation failed', 502)
	}
}
