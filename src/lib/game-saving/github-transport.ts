export const githubApiOrigin = 'https://api.github.com'

export const isSafeGithubPrUrl = (value: string | null | undefined): value is string => {
	if (!value) return false
	try {
		const url = new URL(value)
		return url.protocol === 'https:' && url.hostname === 'github.com' && /^\/hackclub\/sprig\/pull\/\d+(?:\/.*)?$/.test(url.pathname)
	} catch {
		return false
	}
}

/** Only GitHub's API origin is allowed through the credentialed server proxy. */
export const normalizeGithubApiUrl = (value: string): string | null => {
	try {
		const url = new URL(value)
		if (url.origin !== githubApiOrigin || url.username || url.password || url.port) return null
		url.hash = ''
		return url.toString()
	} catch {
		return null
	}
}

export { isSameOriginRequest } from '../utils/request'

export const githubCredentialMatchesUser = (authorizedUser: string | null | undefined, userId: string | null | undefined): boolean =>
	!!authorizedUser && !!userId && authorizedUser === userId

export const githubProxyUrl = (value: string): string => {
	const url = normalizeGithubApiUrl(value)
	if (!url) throw new Error('Unsupported GitHub API URL')
	return `/api/github?url=${encodeURIComponent(url)}`
}

/** Browser requests carry no credential; the server adds its HttpOnly cookie's token. */
export const withoutCredentials = (options: RequestInit): RequestInit => {
	const headers = new Headers(options.headers)
	headers.delete('Authorization')
	headers.delete('Cookie')
	return { ...options, headers }
}
