import type { AstroCookies } from 'astro'

export const clearGithubCookies = (cookies: AstroCookies): void => {
	for (const name of ['githubSession', 'githubUsername', 'githubUserId']) cookies.delete(name, { path: '/' })
}

/** Revoke at GitHub as well as locally; a deleted browser cookie alone does not invalidate a token. */
export const revokeGithubCredential = async (cookies: AstroCookies): Promise<void> => {
	const accessToken = cookies.get('githubSession')?.value
	const clientId = import.meta.env.PUBLIC_GITHUB_CLIENT_ID
	if (!accessToken || !clientId) return
	try {
		await fetch(`https://github.com/settings/connections/applications/${encodeURIComponent(clientId)}`, {
			method: 'DELETE',
			headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
			redirect: 'manual',
			signal: AbortSignal.timeout(5000)
		})
	} catch {
		// Local logout still succeeds if GitHub is unavailable or the token already expired.
	}
}
