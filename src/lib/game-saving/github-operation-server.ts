import sharp from 'sharp'
import { maxSprigSourceBytes } from '../utils/github-raw'
import { hasSafeImageDimensions, maxThumbnailBytes, maxThumbnailPixels } from '../utils/image'
import { gamePathPattern, isApprovedPublishPath, isAutomatedBranch, isSha, validatePullRequestUpdates, validateTreeFiles } from './github-publishing'
import { githubApiOrigin, type GithubOperation } from './github-transport'

const upstreamOwner = 'hackclub'
const upstreamRepo = 'sprig'
const upstreamFullName = `${upstreamOwner}/${upstreamRepo}`
const maxBase64ImageLength = Math.ceil(maxThumbnailBytes / 3) * 4 + 4

interface GithubUser {
	login: string
	[key: string]: unknown
}

interface ResolveOptions {
	operation: GithubOperation
	params: Record<string, unknown>
	user: GithubUser
	accessToken: string
	fetchImpl?: typeof fetch
}

type Failure = { ok: false; response: Response }
type ForkResult = { ok: true; repo: Record<string, any> } | Failure
type ShaResult = { ok: true; sha: string } | Failure
type PullRequestResult = { ok: true; pullRequest: Record<string, any> } | Failure

const jsonResponse = (value: unknown, status = 200): Response => new Response(JSON.stringify(value), {
	status,
	headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
})

const errorResponse = (message: string, status = 400): Response => jsonResponse({ message }, status)

const isRecord = (value: unknown): value is Record<string, any> =>
	!!value && typeof value === 'object' && !Array.isArray(value)

const validRepoName = (value: unknown): value is string =>
	typeof value === 'string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(value) && value !== '.' && value !== '..'

const validPullNumber = (value: unknown): value is number =>
	typeof value === 'number' && Number.isSafeInteger(value) && value > 0

const isUpstream = (params: Record<string, unknown>): boolean =>
	typeof params.owner === 'string' && typeof params.repo === 'string'
		&& params.owner.toLowerCase() === upstreamOwner && params.repo.toLowerCase() === upstreamRepo

const passthrough = (response: Response): Response => {
	if (response.status >= 300 && response.status < 400) return errorResponse('GitHub redirected the request', 502)
	return new Response(response.body, {
		status: response.status,
		headers: {
			'Content-Type': response.headers.get('content-type') ?? 'application/json',
			'Cache-Control': 'no-store'
		}
	})
}

const normalizeImage = async (value: unknown): Promise<string | null> => {
	try {
		if (typeof value !== 'string' || !value || value.length > maxBase64ImageLength || value.length % 4 === 1) return null
		if (!/^[a-zA-Z0-9+/]*={0,2}$/.test(value)) return null
		const bytes = Buffer.from(value, 'base64')
		if (!bytes.length || bytes.length > maxThumbnailBytes) return null
		if (bytes.toString('base64').replace(/=+$/, '') !== value.replace(/=+$/, '')) return null
		const image = sharp(bytes, { limitInputPixels: maxThumbnailPixels, pages: 1, failOn: 'error' })
		const { width = 0, height = 0, format } = await image.metadata()
		if (!['png', 'jpeg', 'webp', 'gif'].includes(format ?? '') || !hasSafeImageDimensions(width, height)) return null
		const png = await image.png().toBuffer()
		return png.length <= maxThumbnailBytes ? png.toString('base64') : null
	} catch {
		return null
	}
}

export const resolveGithubOperation = async ({
	operation,
	params,
	user,
	accessToken,
	fetchImpl = fetch
}: ResolveOptions): Promise<Response> => {
	const username = user.login
	const requestGithub = (path: string, init: RequestInit = {}): Promise<Response> => {
		const headers = new Headers(init.headers)
		headers.set('Authorization', `Bearer ${accessToken}`)
		headers.set('Accept', 'application/json')
		if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
		return fetchImpl(`${githubApiOrigin}${path}`, {
			...init,
			headers,
			redirect: 'manual',
			signal: AbortSignal.timeout(15_000)
		})
	}
	const readJson = async (response: Response): Promise<any> => response.json().catch(() => null)

	const verifyFork = async (): Promise<ForkResult> => {
		if (!validRepoName(params.repo)) return { ok: false, response: errorResponse('Invalid fork repository') }
		const response = await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(params.repo)}`)
		if (!response.ok) return { ok: false, response: passthrough(response) }
		const repo = await readJson(response)
		const parent = repo?.parent
		const parentMatches = parent?.full_name?.toLowerCase() === upstreamFullName
			|| (parent?.owner?.login?.toLowerCase() === upstreamOwner && parent?.name?.toLowerCase() === upstreamRepo)
		if (repo?.fork !== true || repo?.owner?.login?.toLowerCase() !== username.toLowerCase() || !parentMatches)
			return { ok: false, response: errorResponse('Repository is not your Sprig fork', 403) }
		return { ok: true, repo }
	}

	const branchHead = async (repoName: string, branch: string): Promise<ShaResult> => {
		const response = await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/git/ref/heads/${encodeURIComponent(branch)}`)
		if (!response.ok) return { ok: false, response: passthrough(response) }
		const data = await readJson(response)
		if (!isSha(data?.object?.sha)) return { ok: false, response: errorResponse('Invalid branch data from GitHub', 502) }
		return { ok: true, sha: data.object.sha }
	}

	const upstreamMainHead = async (): Promise<ShaResult> => {
		const response = await requestGithub(`/repos/${upstreamFullName}/git/ref/heads/main`)
		if (!response.ok) return { ok: false, response: passthrough(response) }
		const data = await readJson(response)
		if (!isSha(data?.object?.sha)) return { ok: false, response: errorResponse('Invalid main branch data from GitHub', 502) }
		return { ok: true, sha: data.object.sha }
	}

	const authorizedPullRequest = async (): Promise<PullRequestResult> => {
		if (!isUpstream(params) || !validPullNumber(params.pullNumber))
			return { ok: false, response: errorResponse('Invalid upstream pull request') }
		const response = await requestGithub(`/repos/${upstreamFullName}/pulls/${params.pullNumber}`)
		if (!response.ok) return { ok: false, response: passthrough(response) }
		const pullRequest = await readJson(response)
		if (pullRequest?.head?.repo?.owner?.login?.toLowerCase() !== username.toLowerCase()
			|| !isAutomatedBranch(pullRequest?.head?.ref))
			return { ok: false, response: errorResponse('Pull request not found', 404) }
		return { ok: true, pullRequest }
	}

	const validateCommitDiff = async (repoName: string, baseSha: string, headSha: string): Promise<{ ok: true } | Failure> => {
		const response = await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/compare/${baseSha}...${headSha}`)
		if (!response.ok) return { ok: false, response: passthrough(response) }
		const comparison = await readJson(response)
		if (comparison?.status !== 'ahead' || comparison?.total_commits !== 1 || !Array.isArray(comparison?.files)
			|| comparison.files.length === 0 || comparison.files.length > 20)
			return { ok: false, response: errorResponse('Commit must contain one approved publishing changeset', 403) }

		let gameWrites = 0
		let imageWrites = 0
		for (const file of comparison.files) {
			if (!isApprovedPublishPath(file?.filename) || (file.previous_filename !== undefined && !isApprovedPublishPath(file.previous_filename))
				|| !['added', 'modified', 'removed', 'renamed', 'changed'].includes(file?.status))
				return { ok: false, response: errorResponse('Commit contains an unapproved path', 403) }
			if (file.status === 'removed') continue
			if (gamePathPattern.test(file.filename)) gameWrites++
			else imageWrites++
			if (!isSha(file.sha)) return { ok: false, response: errorResponse('Invalid changed blob', 403) }

			const blobResponse = await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/git/blobs/${file.sha}`)
			if (!blobResponse.ok) return { ok: false, response: passthrough(blobResponse) }
			const blob = await readJson(blobResponse)
			if (blob?.encoding !== 'base64' || typeof blob?.content !== 'string')
				return { ok: false, response: errorResponse('Invalid changed blob response', 502) }
			const content = blob.content.replace(/\s/g, '')
			if (gamePathPattern.test(file.filename)) {
				const bytes = Buffer.from(content, 'base64')
				if (bytes.length > maxSprigSourceBytes || bytes.toString('base64').replace(/=+$/, '') !== content.replace(/=+$/, ''))
					return { ok: false, response: errorResponse('Commit contains oversized or invalid game source', 403) }
			} else if (!await normalizeImage(content)) {
				return { ok: false, response: errorResponse('Commit contains an invalid thumbnail', 403) }
			}
		}
		if (gameWrites !== 1 || imageWrites > 1)
			return { ok: false, response: errorResponse('Commit must change one game and at most one image', 403) }
		return { ok: true }
	}

	switch (operation) {
		case 'getUser':
			return jsonResponse(user)

		case 'forkRepository': {
			if (!isUpstream(params)) return errorResponse('Only hackclub/sprig can be forked', 403)
			return passthrough(await requestGithub(`/repos/${upstreamFullName}/forks`, { method: 'POST' }))
		}

		case 'getFork': {
			const fork = await verifyFork()
			return fork.ok ? jsonResponse(fork.repo) : fork.response
		}

		case 'listForks': {
			if (!isUpstream(params)) return errorResponse('Only hackclub/sprig forks can be listed', 403)
			const response = await requestGithub(`/repos/${upstreamFullName}/forks?per_page=100`)
			if (!response.ok) return passthrough(response)
			const forks = await readJson(response)
			if (!Array.isArray(forks)) return errorResponse('Invalid fork list from GitHub', 502)
			return jsonResponse(forks.filter(fork => fork?.owner?.login?.toLowerCase() === username.toLowerCase()))
		}

		case 'getRef': {
			if (params.branch === 'main') {
				if (!isUpstream(params)) return errorResponse('Invalid upstream repository', 403)
				return passthrough(await requestGithub(`/repos/${upstreamFullName}/git/ref/heads/main`))
			}
			if (!isAutomatedBranch(params.branch)) return errorResponse('Unapproved branch')
			const fork = await verifyFork()
			if (!fork.ok) return fork.response
			return passthrough(await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/ref/heads/${encodeURIComponent(params.branch)}`))
		}

		case 'createRef': {
			if (!isAutomatedBranch(params.branchName) || !isSha(params.sha)) return errorResponse('Invalid branch or base commit')
			const fork = await verifyFork()
			if (!fork.ok) return fork.response
			const main = await upstreamMainHead()
			if (!main.ok) return main.response
			if (main.sha !== params.sha) return errorResponse('Branch base must be the current upstream main commit', 403)
			return passthrough(await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/refs`, {
				method: 'POST',
				body: JSON.stringify({ ref: `refs/heads/${params.branchName}`, sha: params.sha })
			}))
		}

		case 'createImageBlob': {
			const fork = await verifyFork()
			if (!fork.ok) return fork.response
			const content = await normalizeImage(params.content)
			if (!content) return errorResponse('Invalid or oversized thumbnail image')
			return passthrough(await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/blobs`, {
				method: 'POST',
				body: JSON.stringify({ content, encoding: 'base64' })
			}))
		}

		case 'createTree': {
			if (!isAutomatedBranch(params.branchName) || !isSha(params.baseTreeSha)) return errorResponse('Invalid branch or base commit')
			const validated = validateTreeFiles(params.files)
			if (!validated.ok) return errorResponse(validated.error)
			const fork = await verifyFork()
			if (!fork.ok) return fork.response
			const head = await branchHead(fork.repo.name, params.branchName)
			if (!head.ok) return head.response
			if (head.sha !== params.baseTreeSha) return errorResponse('Tree base must be the current publishing branch head', 403)
			const tree = validated.files.map(file => ({
				path: file.path,
				mode: '100644',
				type: 'blob',
				...(file.sha !== undefined ? { sha: file.sha } : { content: file.content })
			}))
			return passthrough(await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/trees`, {
				method: 'POST',
				body: JSON.stringify({ base_tree: params.baseTreeSha, tree })
			}))
		}

		case 'getCommit': {
			if (!isAutomatedBranch(params.branchName) || !isSha(params.commitSha)) return errorResponse('Invalid branch or commit')
			const fork = await verifyFork()
			if (!fork.ok) return fork.response
			const head = await branchHead(fork.repo.name, params.branchName)
			if (!head.ok) return head.response
			if (head.sha !== params.commitSha) return errorResponse('Commit must be the current publishing branch head', 403)
			return passthrough(await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/commits/${params.commitSha}`))
		}

		case 'createCommit': {
			if (!isAutomatedBranch(params.branchName) || !isSha(params.treeSha) || !isSha(params.parentSha)
				|| typeof params.message !== 'string' || !params.message || params.message.length > 500)
				return errorResponse('Invalid commit parameters')
			const fork = await verifyFork()
			if (!fork.ok) return fork.response
			const head = await branchHead(fork.repo.name, params.branchName)
			if (!head.ok) return head.response
			if (head.sha !== params.parentSha) return errorResponse('Commit parent must be the current publishing branch head', 403)
			const commitResponse = await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/commits`, {
				method: 'POST',
				body: JSON.stringify({ message: params.message, tree: params.treeSha, parents: [params.parentSha] })
			})
			if (!commitResponse.ok) return passthrough(commitResponse)
			const commit = await readJson(commitResponse)
			if (!isSha(commit?.sha)) return errorResponse('Invalid commit response from GitHub', 502)
			const diff = await validateCommitDiff(fork.repo.name, params.parentSha, commit.sha)
			if (!diff.ok) return diff.response
			return jsonResponse(commit, commitResponse.status)
		}

		case 'updateRef': {
			if (!isAutomatedBranch(params.branchName) || !isSha(params.commitSha) || typeof params.force !== 'boolean')
				return errorResponse('Invalid branch update')
			const fork = await verifyFork()
			if (!fork.ok) return fork.response
			const head = await branchHead(fork.repo.name, params.branchName)
			if (!head.ok) return head.response
			const commitResponse = await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/commits/${params.commitSha}`)
			if (!commitResponse.ok) return passthrough(commitResponse)
			const commit = await readJson(commitResponse)
			if (!Array.isArray(commit?.parents) || commit.parents.length !== 1 || commit.parents[0]?.sha !== head.sha
				|| !isSha(commit?.tree?.sha))
				return errorResponse('Branch update must be one commit on top of the current branch head', 403)
			const diff = await validateCommitDiff(fork.repo.name, head.sha, params.commitSha)
			if (!diff.ok) return diff.response
			return passthrough(await requestGithub(`/repos/${encodeURIComponent(username)}/${encodeURIComponent(fork.repo.name)}/git/refs/heads/${encodeURIComponent(params.branchName)}`, {
				method: 'PATCH',
				body: JSON.stringify({ sha: params.commitSha, force: params.force })
			}))
		}

		case 'searchPullRequests': {
			if (!isUpstream(params) || (params.state !== 'open' && params.state !== 'closed'))
				return errorResponse('Invalid pull request search')
			const closed = params.state === 'closed'
			const query = encodeURIComponent(`repo:${upstreamFullName} is:pr ${closed ? 'is:closed is:unmerged' : 'is:open'} author:${username}`)
			const sort = closed ? 'sort=updated&order=desc' : 'sort=created&order=asc'
			return passthrough(await requestGithub(`/search/issues?q=${query}&${sort}&per_page=100`))
		}

		case 'getPullRequest': {
			const result = await authorizedPullRequest()
			return result.ok ? jsonResponse(result.pullRequest) : result.response
		}

		case 'getPullRequestFiles': {
			const result = await authorizedPullRequest()
			if (!result.ok) return result.response
			return passthrough(await requestGithub(`/repos/${upstreamFullName}/pulls/${params.pullNumber}/files?per_page=100`))
		}

		case 'createPullRequest': {
			if (!isUpstream(params) || !isAutomatedBranch(params.head) || params.base !== 'main'
				|| typeof params.title !== 'string' || !params.title || params.title.length > 200
				|| typeof params.body !== 'string' || params.body.length > 20_000
				|| (params.forkOwner !== undefined && (typeof params.forkOwner !== 'string' || params.forkOwner.toLowerCase() !== username.toLowerCase())))
				return errorResponse('Invalid publishing pull request')
			return passthrough(await requestGithub(`/repos/${upstreamFullName}/pulls`, {
				method: 'POST',
				body: JSON.stringify({
					title: params.title,
					head: `${username}:${params.head}`,
					base: 'main',
					body: params.body
				})
			}))
		}

		case 'updatePullRequest': {
			const validated = validatePullRequestUpdates(params.updates)
			if (!validated.ok) return errorResponse(validated.error)
			const result = await authorizedPullRequest()
			if (!result.ok) return result.response
			return passthrough(await requestGithub(`/repos/${upstreamFullName}/pulls/${params.pullNumber}`, {
				method: 'PATCH',
				body: JSON.stringify(validated.updates)
			}))
		}

		default:
			return errorResponse('Unsupported GitHub operation')
	}
}
