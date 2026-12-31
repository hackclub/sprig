import type { APIRoute } from 'astro'

export const POST: APIRoute = async ({ request, cookies }) => {
	const origin = request.headers.get('origin')
	if (origin && origin !== new URL(request.url).origin) return new Response('Cross-origin request blocked', { status: 403 })
	for (const name of ['githubSession', 'githubUsername', 'githubUserId']) cookies.delete(name, { path: '/' })
	return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}
