/** Server-only OAuth code exchange. Never import this module from browser code. */
export async function fetchGitHubAccessToken(code: string): Promise<string | null> {
	if (typeof window !== 'undefined') throw new Error('GitHub token exchange is server-only')
	try {
		const response = await fetch('https://github.com/login/oauth/access_token', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json'
			},
			body: JSON.stringify({
				client_id: import.meta.env.PUBLIC_GITHUB_CLIENT_ID,
				client_secret: process.env.GITHUB_CLIENT_SECRET,
				code
			}),
			redirect: 'manual',
			signal: AbortSignal.timeout(10_000)
		})
		const textResponse = await response.text()
		if (!response.ok) {
			console.error(`GitHub OAuth token request failed with status ${response.status}`)
			return null
		}
		const data = JSON.parse(textResponse)
		return data.access_token || null
	} catch (error) {
		console.error('Error fetching GitHub access token:', error)
		return null
	}
}
