import type { APIRoute } from 'astro'
import { getSession } from '../../lib/game-saving/account'
import { githubCredentialMatchesUser, normalizeGithubApiUrl } from '../../lib/game-saving/github-transport'

const maxProxyBodyBytes = 8 * 1024 * 1024

const readBody = async (request: Request): Promise<ArrayBuffer | null> => {
	const declared = Number(request.headers.get('content-length'))
	if (Number.isFinite(declared) && declared > maxProxyBodyBytes) return null
	if (!request.body) return new ArrayBuffer(0)
	const reader = request.body.getReader()
	const chunks: Uint8Array[] = []
	let total = 0
	while (true) {
		const { done, value } = await reader.read()
		if (done) break
		total += value.byteLength
		if (total > maxProxyBodyBytes) {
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

const handler: APIRoute = async ({ request, cookies }) => {
	const origin = request.headers.get('origin')
	if (origin && origin !== new URL(request.url).origin) return new Response('Cross-origin request blocked', { status: 403 })
	const accessToken = cookies.get('githubSession')?.value
	if (!accessToken) return new Response('GitHub authorization required', { status: 401 })
	const session = await getSession(cookies)
	const authorizedUser = cookies.get('githubUserId')?.value
	if (!session?.session.full || !githubCredentialMatchesUser(authorizedUser, session.user.id))
		return new Response('GitHub authorization does not belong to this user', { status: 403 })
	const target = normalizeGithubApiUrl(new URL(request.url).searchParams.get('url') ?? '')
	if (!target) return new Response('Invalid GitHub API URL', { status: 400 })
	const body = ['GET', 'HEAD'].includes(request.method) ? undefined : await readBody(request)
	if (body === null) return new Response('Request body is too large', { status: 413 })

	const headers = new Headers()
	for (const [name, value] of request.headers) {
		if (['authorization', 'cookie', 'host', 'content-length', 'connection', 'origin', 'referer'].includes(name.toLowerCase())) continue
		headers.set(name, value)
	}
	headers.set('Authorization', `Bearer ${accessToken}`)
	headers.set('Accept', request.headers.get('accept') ?? 'application/json')

	// Never follow a redirect with the credential attached.
	const response = await fetch(target, { method: request.method, headers, body, redirect: 'manual' })
	if (response.status >= 300 && response.status < 400) return new Response('GitHub redirected the request', { status: 502 })
	return new Response(response.body, {
		status: response.status,
		headers: {
			'Content-Type': response.headers.get('content-type') ?? 'application/json',
			'Cache-Control': 'no-store'
		}
	})
}

export const GET = handler
export const POST = handler
export const PATCH = handler
export const PUT = handler
export const DELETE = handler
