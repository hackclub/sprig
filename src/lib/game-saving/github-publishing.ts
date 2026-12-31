import { isOversizedSource } from '../utils/github-raw'

export const automatedBranchPattern = /^Automated-PR-\d+$/
export const shaPattern = /^[0-9a-f]{40}$/i
export const gamePathPattern = /^games\/[a-zA-Z0-9_-]+\.js$/
export const imagePathPattern = /^games\/img\/[a-zA-Z0-9_-]+\.png$/

export interface PublishingTreeFile {
	path: string
	content?: string
	sha?: string | null
}

export const isAutomatedBranch = (value: unknown): value is string =>
	typeof value === 'string' && automatedBranchPattern.test(value)

export const isSha = (value: unknown): value is string =>
	typeof value === 'string' && shaPattern.test(value)

export const isApprovedPublishPath = (value: unknown): value is string =>
	typeof value === 'string' && (gamePathPattern.test(value) || imagePathPattern.test(value))

export const validateTreeFiles = (value: unknown): { ok: true; files: PublishingTreeFile[] } | { ok: false; error: string } => {
	if (!Array.isArray(value) || value.length === 0 || value.length > 20) return { ok: false, error: 'Invalid tree file count' }
	const files: PublishingTreeFile[] = []
	let gameWrites = 0
	let imageWrites = 0
	for (const entry of value) {
		if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return { ok: false, error: 'Invalid tree entry' }
		const file = entry as Record<string, unknown>
		if (!isApprovedPublishPath(file.path)) return { ok: false, error: 'Unapproved game or image path' }
		if (file.sha === null) {
			if (file.content !== undefined) return { ok: false, error: 'Invalid file deletion' }
			files.push({ path: file.path, sha: null })
			continue
		}
		if (gamePathPattern.test(file.path)) {
			if (typeof file.content !== 'string' || file.sha !== undefined || isOversizedSource(file.content)) {
				return { ok: false, error: 'Invalid or oversized game source' }
			}
			gameWrites++
			files.push({ path: file.path, content: file.content })
			continue
		}
		if (!isSha(file.sha) || file.content !== undefined) return { ok: false, error: 'Invalid image blob' }
		imageWrites++
		files.push({ path: file.path, sha: file.sha })
	}
	if (gameWrites !== 1 || imageWrites > 1) return { ok: false, error: 'A publish must contain one game and at most one image' }
	return { ok: true, files }
}

export const validatePullRequestUpdates = (value: unknown): { ok: true; updates: { title?: string; body?: string; state?: 'open' } } | { ok: false; error: string } => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return { ok: false, error: 'Invalid pull request updates' }
	const input = value as Record<string, unknown>
	if (Object.keys(input).some(key => !['title', 'body', 'state'].includes(key))) return { ok: false, error: 'Unapproved pull request field' }
	const updates: { title?: string; body?: string; state?: 'open' } = {}
	if (input.title !== undefined) {
		if (typeof input.title !== 'string' || !input.title || input.title.length > 200) return { ok: false, error: 'Invalid pull request title' }
		updates.title = input.title
	}
	if (input.body !== undefined) {
		if (typeof input.body !== 'string' || input.body.length > 20_000) return { ok: false, error: 'Invalid pull request body' }
		updates.body = input.body
	}
	if (input.state !== undefined) {
		if (input.state !== 'open') return { ok: false, error: 'Only reopening a pull request is allowed' }
		updates.state = 'open'
	}
	if (Object.keys(updates).length === 0) return { ok: false, error: 'No pull request updates supplied' }
	return { ok: true, updates }
}
