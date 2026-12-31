import { afterEach, expect, test, vi } from 'vitest'
import { revokeGithubCredential } from './github-server'

afterEach(() => {
	vi.unstubAllGlobals()
	vi.unstubAllEnvs()
})

test('revocation uses GitHub’s OAuth token endpoint with client authentication', async () => {
	vi.stubEnv('PUBLIC_GITHUB_CLIENT_ID', 'client-id')
	vi.stubEnv('GITHUB_CLIENT_SECRET', 'client-secret')
	const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
	vi.stubGlobal('fetch', fetchMock)
	const cookies = { get: (name: string) => name === 'githubSession' ? { value: 'token' } : undefined }

	await revokeGithubCredential(cookies as any)

	expect(fetchMock).toHaveBeenCalledOnce()
	const [url, options] = fetchMock.mock.calls[0]!
	expect(url).toBe('https://api.github.com/applications/client-id/token')
	expect(options.method).toBe('DELETE')
	expect(options.headers.Authorization).toBe(`Basic ${Buffer.from('client-id:client-secret').toString('base64')}`)
	expect(JSON.parse(options.body)).toEqual({ access_token: 'token' })
	expect(options.redirect).toBe('manual')
})
