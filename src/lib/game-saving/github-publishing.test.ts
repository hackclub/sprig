import { expect, test } from 'vitest'
import { isAutomatedBranch, validatePullRequestUpdates, validateTreeFiles } from './github-publishing'

const sha = 'a'.repeat(40)

test('publishing trees allow one bounded game and an optional image', () => {
	const result = validateTreeFiles([
		{ path: 'games/my-game.js', content: '/* @title: My game */' },
		{ path: 'games/img/my-game.png', sha },
		{ path: 'games/old-name.js', sha: null }
	])
	expect(result.ok).toBe(true)
	expect(isAutomatedBranch('Automated-PR-123')).toBe(true)
	expect(isAutomatedBranch('main')).toBe(false)
	expect(isAutomatedBranch('Automated-PR-123/other')).toBe(false)
})

test('publishing trees reject arbitrary paths, image content, and oversized source', () => {
	expect(validateTreeFiles([{ path: 'secrets.txt', content: 'secret' }]).ok).toBe(false)
	expect(validateTreeFiles([{ path: 'games/my-game.js', content: 'x'.repeat(2 * 1024 * 1024 + 1) }]).ok).toBe(false)
	expect(validateTreeFiles([
		{ path: 'games/my-game.js', content: 'code' },
		{ path: 'games/img/my-game.png', content: 'not-an-image' }
	]).ok).toBe(false)
	expect(validateTreeFiles([
		{ path: 'games/one.js', content: 'one' },
		{ path: 'games/two.js', content: 'two' }
	]).ok).toBe(false)
})

test('pull request updates cannot close PRs or change arbitrary fields', () => {
	expect(validatePullRequestUpdates({ state: 'open', title: 'Game' }).ok).toBe(true)
	expect(validatePullRequestUpdates({ state: 'closed' }).ok).toBe(false)
	expect(validatePullRequestUpdates({ base: 'other' }).ok).toBe(false)
	expect(validatePullRequestUpdates({ title: 'x'.repeat(201) }).ok).toBe(false)
})
