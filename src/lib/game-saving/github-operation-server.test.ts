import { expect, test } from 'vitest'
import { resolveGithubOperation } from './github-operation-server'
import type { GithubOperation } from './github-transport'

const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), {
	status,
	headers: { 'Content-Type': 'application/json' }
})

const headSha = 'a'.repeat(40)
const commitSha = 'b'.repeat(40)
const treeSha = 'c'.repeat(40)
const blobSha = 'd'.repeat(40)

test('arbitrary repositories are rejected before any destructive request', async () => {
	const calls: { url: string; method: string }[] = []
	const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
		calls.push({ url: String(input), method: init?.method ?? 'GET' })
		return json({
			fork: true,
			name: 'other',
			owner: { login: 'victim' },
			parent: { full_name: 'victim/other' }
		})
	}) as typeof fetch
	const response = await resolveGithubOperation({
		operation: 'updateRef',
		params: { owner: 'victim', repo: 'other', branchName: 'Automated-PR-1', commitSha, force: true },
		user: { login: 'victim' },
		accessToken: 'secret',
		fetchImpl
	})
	expect(response.status).toBe(403)
	expect(calls).toEqual([{ url: 'https://api.github.com/repos/victim/other', method: 'GET' }])
})

test('unknown destructive operations are not resolved', async () => {
	let called = false
	const fetchImpl = (async () => {
		called = true
		return json({})
	}) as typeof fetch
	const response = await resolveGithubOperation({
		operation: 'deleteRepository' as GithubOperation,
		params: {},
		user: { login: 'victim' },
		accessToken: 'secret',
		fetchImpl
	})
	expect(response.status).toBe(400)
	expect(called).toBe(false)
})

test('tree validation rejects unapproved paths before contacting GitHub', async () => {
	let called = false
	const fetchImpl = (async () => {
		called = true
		return json({})
	}) as typeof fetch
	const response = await resolveGithubOperation({
		operation: 'createTree',
		params: {
			repo: 'sprig',
			branchName: 'Automated-PR-1',
			baseTreeSha: headSha,
			files: [{ path: 'outside.js', content: 'code' }]
		},
		user: { login: 'victim' },
		accessToken: 'secret',
		fetchImpl
	})
	expect(response.status).toBe(400)
	expect(called).toBe(false)
})

test('a verified Sprig fork can fast-forward an automated publishing branch', async () => {
	const calls: { url: string; method: string; body?: string }[] = []
	const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const url = String(input)
		const method = init?.method ?? 'GET'
		calls.push({ url, method, body: typeof init?.body === 'string' ? init.body : undefined })
		if (url === 'https://api.github.com/repos/victim/sprig') {
			return json({ fork: true, name: 'sprig', owner: { login: 'victim' }, parent: { full_name: 'hackclub/sprig' } })
		}
		if (url.endsWith('/git/ref/heads/Automated-PR-1') && method === 'GET') {
			return json({ object: { sha: headSha } })
		}
		if (url.endsWith(`/git/commits/${commitSha}`)) {
			return json({ parents: [{ sha: headSha }], tree: { sha: treeSha } })
		}
		if (url.endsWith(`/compare/${headSha}...${commitSha}`)) {
			return json({
				status: 'ahead',
				total_commits: 1,
				files: [{ filename: 'games/my-game.js', status: 'modified', sha: blobSha }]
			})
		}
		if (url.endsWith(`/git/blobs/${blobSha}`)) {
			return json({ encoding: 'base64', content: Buffer.from('game code').toString('base64') })
		}
		if (url.endsWith('/git/refs/heads/Automated-PR-1') && method === 'PATCH') return json({ ok: true })
		return json({ message: 'unexpected request' }, 500)
	}) as typeof fetch
	const response = await resolveGithubOperation({
		operation: 'updateRef',
		params: { owner: 'victim', repo: 'sprig', branchName: 'Automated-PR-1', commitSha, force: false },
		user: { login: 'victim' },
		accessToken: 'secret',
		fetchImpl
	})
	expect(response.status).toBe(200)
	expect(calls.map(call => call.method)).toEqual(['GET', 'GET', 'GET', 'GET', 'GET', 'PATCH'])
	expect(JSON.parse(calls.at(-1)!.body!)).toEqual({ sha: commitSha, force: false })
})

test('branch updates reject an arbitrary existing tree diff', async () => {
	const methods: string[] = []
	const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
		const url = String(input)
		const method = init?.method ?? 'GET'
		methods.push(method)
		if (url === 'https://api.github.com/repos/victim/sprig') {
			return json({ fork: true, name: 'sprig', owner: { login: 'victim' }, parent: { full_name: 'hackclub/sprig' } })
		}
		if (url.endsWith('/git/ref/heads/Automated-PR-1')) return json({ object: { sha: headSha } })
		if (url.endsWith(`/git/commits/${commitSha}`)) return json({ parents: [{ sha: headSha }], tree: { sha: treeSha } })
		if (url.endsWith(`/compare/${headSha}...${commitSha}`)) {
			return json({
				status: 'ahead',
				total_commits: 1,
				files: [{ filename: 'outside.txt', status: 'added', sha: blobSha }]
			})
		}
		return json({ message: 'unexpected request' }, 500)
	}) as typeof fetch
	const response = await resolveGithubOperation({
		operation: 'updateRef',
		params: { owner: 'victim', repo: 'sprig', branchName: 'Automated-PR-1', commitSha, force: true },
		user: { login: 'victim' },
		accessToken: 'secret',
		fetchImpl
	})
	expect(response.status).toBe(403)
	expect(methods).not.toContain('PATCH')
	expect(methods).not.toContain('DELETE')
})
