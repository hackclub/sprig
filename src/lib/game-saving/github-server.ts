import type { AstroCookies } from 'astro'

export const clearGithubCookies = (cookies: AstroCookies): void => {
	for (const name of ['githubSession', 'githubUsername', 'githubUserId']) cookies.delete(name, { path: '/' })
}

/** Revoke at GitHub as well as locally; a deleted browser cookie alone does not invalidate a token. */
export const revokeGithubCredential = async (cookies: AstroCookies): Promise<void> => {
	const accessToken = cookies.get('githubSession')?.value
	const clientId = import.meta.env.PUBLIC_GITHUB_CLIENT_ID
	const clientSecret = process.env.GITHUB_CLIENT_SECRET
	if (!accessToken || !clientId || !clientSecret) return
	try {
		const response = await fetch(`https://api.github.com/applications/${encodeURIComponent(clientId)}/token`, {
			method: 'DELETE',
			headers: {
				Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
				Accept: 'application/json',
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ access_token: accessToken }),
			redirect: 'manual',
			signal: AbortSignal.timeout(5000)
		})
		if (!response.ok) console.error(`GitHub token revocation failed with status ${response.status}`)
	} catch {
		// Local logout still succeeds if GitHub is unavailable or the token already expired.
	}
}
