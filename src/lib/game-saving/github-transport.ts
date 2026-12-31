export const githubApiOrigin = 'https://api.github.com'

export const githubOperations = [
	'getUser',
	'forkRepository',
	'getFork',
	'listForks',
	'getRef',
	'createRef',
	'createImageBlob',
	'createTree',
	'getCommit',
	'createCommit',
	'updateRef',
	'searchPullRequests',
	'getPullRequest',
	'getPullRequestFiles',
	'createPullRequest',
	'updatePullRequest'
] as const

export type GithubOperation = typeof githubOperations[number]

export const isGithubOperation = (value: unknown): value is GithubOperation =>
	typeof value === 'string' && (githubOperations as readonly string[]).includes(value)

/** Browser requests name an operation; the server builds the GitHub URL and adds the credential. */
export const githubOperationRequest = (operation: GithubOperation, params: Record<string, unknown> = {}): RequestInit => ({
	method: 'POST',
	headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
	body: JSON.stringify({ operation, params })
})

export const isSafeGithubPrUrl = (value: string | null | undefined): value is string => {
	if (!value) return false
	try {
		const url = new URL(value)
		return url.protocol === 'https:' && url.hostname === 'github.com' && /^\/hackclub\/sprig\/pull\/\d+(?:\/.*)?$/.test(url.pathname)
	} catch {
		return false
	}
}

export { isSameOriginRequest } from '../utils/request'

export const githubCredentialMatchesUser = (authorizedUser: string | null | undefined, userId: string | null | undefined): boolean =>
	!!authorizedUser && !!userId && authorizedUser === userId
