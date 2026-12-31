import type { APIRoute } from 'astro'
import { firestore } from '../lib/game-saving/account'

export const GET: APIRoute = async ({ redirect, cookies }) => {
	const sessionId = cookies.get('sprigSession').value
	if (sessionId) await firestore.collection('sessions').doc(sessionId).delete()
	cookies.delete('sprigSession', { path: '/' })
	cookies.delete('sprigTempGame', { path: '/' })
	for (const name of ['githubSession', 'githubUsername', 'githubUserId']) cookies.delete(name, { path: '/' })
	return redirect('/', 302)
}