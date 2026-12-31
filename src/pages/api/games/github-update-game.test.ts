import { expect, test } from 'vitest'
import { isSafeGithubPrUrl } from '../../../lib/game-saving/github-transport'

test('only Hack Club Sprig pull request URLs are accepted', () => {
	expect(isSafeGithubPrUrl('https://github.com/hackclub/sprig/pull/4633')).toBe(true)
	expect(isSafeGithubPrUrl('https://github.com/hackclub/sprig/pull/4633/files')).toBe(true)
	for (const url of [
		'https://github.com/other/repo/pull/1',
		'https://evil.example/hackclub/sprig/pull/1',
		'javascript:alert(1)',
		'https://github.com/hackclub/sprig/issues/1',
		'not a url'
	]) expect(isSafeGithubPrUrl(url), url).toBe(false)
})
