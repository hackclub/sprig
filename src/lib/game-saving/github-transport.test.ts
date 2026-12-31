import { expect, test } from 'vitest'
import { githubCredentialMatchesUser, githubProxyUrl, normalizeGithubApiUrl, withoutCredentials } from './github-transport'

test('only the GitHub API origin can use the credential proxy', () => {
	expect(normalizeGithubApiUrl('https://api.github.com/user')).toBe('https://api.github.com/user')
	expect(githubProxyUrl('https://api.github.com/user')).toBe('/api/github?url=https%3A%2F%2Fapi.github.com%2Fuser')
	for (const url of ['https://example.com/user', 'http://api.github.com/user', 'https://api.github.com.evil.example/user', 'https://user@api.github.com/user']) {
		expect(normalizeGithubApiUrl(url), url).toBeNull()
	}
})

test('GitHub credentials are bound to the current user', () => {
	expect(githubCredentialMatchesUser('user-a', 'user-a')).toBe(true)
	expect(githubCredentialMatchesUser('user-a', 'user-b')).toBe(false)
	expect(githubCredentialMatchesUser(null, 'user-a')).toBe(false)
	expect(githubCredentialMatchesUser('user-a', null)).toBe(false)
})

test('browser transport removes authorization and cookie headers', () => {
	const result = withoutCredentials({ headers: { Authorization: 'Bearer secret', Cookie: 'secret', Accept: 'application/json' } })
	const headers = new Headers(result.headers)
	expect(headers.has('Authorization')).toBe(false)
	expect(headers.has('Cookie')).toBe(false)
	expect(headers.get('Accept')).toBe('application/json')
})
