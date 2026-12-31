import type { APIRoute } from 'astro'
import { firestore } from '../lib/game-saving/account'
import { clearGithubCookies, revokeGithubCredential } from '../lib/game-saving/github-server'
import { isSameOriginRequest } from '../lib/game-saving/github-transport'

export const GET: APIRoute = async ({ request, redirect, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	const sessionId = cookies.get('sprigSession')?.value
	if (sessionId) await firestore.collection('sessions').doc(sessionId).delete()
	await revokeGithubCredential(cookies)
	cookies.delete('sprigSession', { path: '/' })
	cookies.delete('sprigTempGame', { path: '/' })
	clearGithubCookies(cookies)
	return redirect('/', 302)
}