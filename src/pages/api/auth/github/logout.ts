import type { APIRoute } from 'astro'
import { isSameOriginRequest } from '../../../../lib/game-saving/github-transport'
import { clearGithubCookies, revokeGithubCredential } from '../../../../lib/game-saving/github-server'

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	await revokeGithubCredential(cookies)
	clearGithubCookies(cookies)
	return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}
