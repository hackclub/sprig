import { expect, test } from 'vitest'
import { githubCredentialMatchesUser, githubOperationRequest, isGithubOperation, isSameOriginRequest } from './github-transport'

test('browser transport names an operation instead of forwarding a URL or credential', () => {
	const result = githubOperationRequest('getRef', { owner: 'hackclub', repo: 'sprig', branch: 'main' })
	expect(result.method).toBe('POST')
	const headers = new Headers(result.headers)
	expect(headers.has('Authorization')).toBe(false)
	expect(headers.has('Cookie')).toBe(false)
	expect(JSON.parse(String(result.body))).toEqual({
		operation: 'getRef',
		params: { owner: 'hackclub', repo: 'sprig', branch: 'main' }
	})
	expect(String(result.body)).not.toContain('https://api.github.com')
	expect(isGithubOperation('getRef')).toBe(true)
	expect(isGithubOperation('deleteRepository')).toBe(false)
	expect(isGithubOperation('arbitraryProxy')).toBe(false)
})

test('GitHub credentials are bound to the current user', () => {
	expect(githubCredentialMatchesUser('user-a', 'user-a')).toBe(true)
	expect(githubCredentialMatchesUser('user-a', 'user-b')).toBe(false)
	expect(githubCredentialMatchesUser(null, 'user-a')).toBe(false)
	expect(githubCredentialMatchesUser('user-a', null)).toBe(false)
})

test('credential requests require a same-origin browser context', () => {
	expect(isSameOriginRequest(new Request('https://sprig.hackclub.com/api/github', { method: 'POST', headers: { Origin: 'https://sprig.hackclub.com' } }))).toBe(true)
	expect(isSameOriginRequest(new Request('https://sprig.hackclub.com/api/github', { method: 'POST' }))).toBe(false)
	expect(isSameOriginRequest(new Request('https://sprig.hackclub.com/api/github', { headers: { Origin: 'https://attacker.example' } }))).toBe(false)
	expect(isSameOriginRequest(new Request('https://sprig.hackclub.com/api/github', { headers: { 'Sec-Fetch-Site': 'cross-site' } }))).toBe(false)
	expect(isSameOriginRequest(new Request('https://sprig.hackclub.com/api/github'))).toBe(true)
})
