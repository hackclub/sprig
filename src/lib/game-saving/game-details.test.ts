import { describe, expect, test } from 'vitest'
// The review bot's own checks, so this fails when the two disagree
import { extractAboutAndGameplay, extractAuthor, findUnsupportedBrowserApis, validateMetadataHeader } from '../../../.github/scripts/review-utils.mjs'
import { defaultExampleCode } from '../examples'
import { checkForm, checkGameCodeForPublish, detailsEdit, fillForm, formatPullRequestBody, type GameDetails, gameFileSlug, hasSafeImageDimensions, isSafeThumbnailDataUrl, maxGameBytes, readDetails, readyPublishForm, suggestTags, usedKeys } from './game-details'

const today = new Date().toISOString().slice(0, 10)
const details: GameDetails = { title: 'Box Town', author: 'Sam', description: 'Push boxes around town.', tags: ['puzzle', 'retro'], addedOn: today }

const write = (code: string, values = details) => {
	const { range, text } = detailsEdit(code, values)
	return code.slice(0, range.from) + text + code.slice(range.to)
}
const failures = (code: string) => validateMetadataHeader(code, 'game.js').checks.filter(({ ok }: { ok: boolean }) => !ok)

describe('writing details', () => {
	test('the review bot accepts them, whatever was there before', () => {
		for (const code of [
			'const player = "p"',
			'\n\n// hi\nconst player = "p"',
			defaultExampleCode,
			'/*\n@title: getting_started\n@description: "Getting Started" is a tutorial.\n@author: leo, edits\n@tags: [\'tutorial\']\n@addedOn: 2022-07-26\n\nCheck the tutorial.\n*/\nfoo()',
			'/**\n * @title: Old\n * @description: Two\n * lines\n */\nfoo()',
			'// @ts-check\n/* @title: Old */\nfoo()'
		]) {
			const result = write(code)
			expect(result.startsWith('/*\n@title: Box Town\n')).toBe(true)
			expect(failures(result)).toEqual([])
			expect(result.match(/@title:/g)).toHaveLength(1)
			expect(readDetails(result)).toEqual(details)
			expect(write(result)).toBe(result)
		}
	})

	test('odd characters stay harmless', () => {
		const result = write('foo()', { ...details, title: 'It\'s */ "fun"', description: 'One\ntwo */ alert(1)', tags: ["don't", '8-bit'] })
		expect(failures(result)).toEqual([])
		expect(result.indexOf('*/')).toBe(result.indexOf('*/\n\nfoo()'))
		expect(result).toContain("@tags: ['dont', '8-bit']")
	})

	test('no field can end the comment early', () => {
		for (const text of ['x **// alert(1) /*', 'x ***/// alert(1)', 'x *\n/ alert(1)', 'x **/ / alert(1)']) {
			const result = write('foo()', { ...details, title: text, author: text, description: text, tags: [text] })
			expect(result.indexOf('*/')).toBe(result.indexOf('*/\n\nfoo()'))
		}
	})

	test('comment-like text in strings is not treated as a header', () => {
		const code = 'const note = "/* @title: Fake */"\nfoo()'
		expect(readDetails(code)).toEqual({})
		const result = write(code)
		expect(result).toContain('const note = "/* @title: Fake */"')
		expect(result.match(/@title:/g)).toHaveLength(2)
	})

	test('comment-like text in regular expressions is not treated as a header', () => {
		const code = 'const symbols = /[/*]/;\n/*\n@title: Old\n*/\nfoo()'
		expect(readDetails(code)).toEqual({ title: 'Old' })
		const result = write(code)
		expect(result).toContain('const symbols = /[/*]/;')
		expect(failures(result)).toEqual([])
		expect(readDetails(result)).toEqual(details)
	})

	test('comment-like text in nested templates is not treated as a header', () => {
		const code = 'const s = `x ${ `/*\n@title: T\n*/` } y`\nfoo()'
		expect(readDetails(code)).toEqual({})
		const result = write(code)
		expect(result.startsWith('/*\n@title: Box Town\n')).toBe(true)
		expect(result).toContain(code)
	})

	test('the code and other comments stay', () => {
		expect(write('/* mine */\n/*\n@title: Old\n\nThanks to Kim\n*/\nfoo()')).toMatch(/\*\/\n\n\/\* mine \*\/\n\n\/\*\nThanks to Kim\n\*\/\nfoo\(\)$/)
		expect(write(defaultExampleCode)).not.toContain('First time?')
	})
})

test('examples are not taken for real details', () => {
	expect(readDetails(defaultExampleCode)).toEqual({})
	expect(readDetails('foo()')).toEqual({})
	expect(fillForm(defaultExampleCode, 'Maze Runner', 'sam')).toMatchObject({ title: 'Maze Runner', author: 'sam', tags: ['maze'], addedOn: today })
})

test('publish waits for the editor instead of filling from empty code', () => {
	expect(readyPublishForm(undefined, 'Maze Runner', 'sam')).toBeNull()
	expect(readyPublishForm('/*\n@title: Keep Me\n@author: sam\n@description: A maze.\n@tags: maze\n*/\n', 'Maze Runner', 'sam'))
		.toMatchObject({ title: 'Maze Runner', author: 'sam', description: 'A maze.', tags: ['maze'] })
})

test('old dates are replaced', () => {
	expect(write('foo()', { ...details, addedOn: '2022-01-01' })).toContain(`@addedOn: ${today}`)
	expect(readDetails("/*\n@title: A\n@addedOn: 2025-00-00\n*/").addedOn).toBeUndefined()
})

test('the form says what is missing', () => {
	const form = fillForm('', '', '')
	expect(Object.keys(checkForm(form)).sort()).toEqual(['author', 'description', 'howToPlay', 'tags', 'title'])
	expect(checkForm({ ...form, ...details, howToPlay: 'WASD' })).toEqual({})
	expect(checkForm({ ...form, ...details, howToPlay: 'WASD', title: 'my game' }).title).toBeDefined()
})

test('suggestions', () => {
	expect(suggestTags('Dodge enemies in an endless maze')).toEqual(['maze', 'endless', 'action'])
	expect(suggestTags('hello')).toEqual([])
	expect(usedKeys('onInput("w", a); onInput( \'d\', b); onInput("w", c)')).toEqual(['W', 'D'])
})

test('unsafe game names and thumbnails are rejected', () => {
	expect(gameFileSlug('Box Town')).toBe('Box-Town')
	expect(gameFileSlug('Dr. Mario')).toBe('Dr-Mario')
	expect(gameFileSlug("Cat's Quest!")).toBe('Cats-Quest')
	expect(gameFileSlug('Box  --  Town')).toBe('Box-Town')
	expect(gameFileSlug('Battleship!')).toBe('Battleship')
	for (const slug of ['Box Town', 'Dr. Mario', "Cat's Quest!", '8-bit_Runner']) {
		expect(`${gameFileSlug(slug)}.js`).toMatch(/^[a-zA-Z0-9_-]+\.js$/)
	}
	for (const bad of ['', '!!!', '.', '..', '.hidden', '../evil', 'a/b', 'a\\b', 'foo..bar', 'bad\0name']) {
		expect(gameFileSlug(bad)).toBeNull()
	}
	const form = { ...fillForm('', '', ''), ...details, howToPlay: 'WASD', title: '../evil' }
	expect(checkForm(form).title).toBeDefined()

	expect(isSafeThumbnailDataUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true)
	expect(isSafeThumbnailDataUrl('data:image/jpeg;base64,/9j/4AAQ')).toBe(true)
	expect(isSafeThumbnailDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false)
	expect(isSafeThumbnailDataUrl('javascript:alert(1)')).toBe(false)
	expect(isSafeThumbnailDataUrl('https://example.com/a.png')).toBe(false)
	expect(hasSafeImageDimensions(1024, 1024)).toBe(true)
	expect(hasSafeImageDimensions(10000, 10000)).toBe(false)
	expect(hasSafeImageDimensions(4096, 4097)).toBe(false)
	expect(hasSafeImageDimensions(0, 100)).toBe(false)
	expect(hasSafeImageDimensions(NaN, 100)).toBe(false)
})

test('PR description and code checks match auto-triage', () => {
	const body = formatPullRequestBody({
		author: 'Sam',
		description: 'Push boxes into goals.',
		howToPlay: 'WASD to move, J to restart.'
	})
	expect(extractAuthor(body)).toBe('Sam')
	expect(extractAboutAndGameplay(body)).toEqual({
		about: 'Push boxes into goals.',
		gameplay: 'WASD to move, J to restart.'
	})

	expect(checkGameCodeForPublish('// window.location.reload()\n/* fetch("/x") */\nconst x = 1')).toEqual([])
	expect(checkGameCodeForPublish('window.alert("hi"); fetch("/x")')[0]).toMatch(/window.*alert.*fetch/)
	expect(checkGameCodeForPublish('const s = `a ${ `b // c` } d`; fetch("/x")')[0]).toMatch(/fetch/)
	const regexThenFetch = 'if (true) {}\n/[/*]/;\nfetch("/x")\n/* */'
	expect(checkGameCodeForPublish(regexThenFetch)[0]).toMatch(/fetch/)
	expect(findUnsupportedBrowserApis(regexThenFetch)).toContain('fetch')
	expect(checkGameCodeForPublish('globalThis["fetch"]("/x")')[0]).toMatch(/globalThis/)
	expect(checkGameCodeForPublish('const f = fetch; f("/x")')[0]).toMatch(/fetch/)
	expect(findUnsupportedBrowserApis('const f = fetch; f("/x")')).toContain('fetch')
	expect(checkGameCodeForPublish('w\\u0069ndow.location.reload()')[0]).toMatch(/window/)
	expect(checkGameCodeForPublish('window\n.location.reload()')[0]).toMatch(/window/)
	expect(checkGameCodeForPublish('const s = "abc\\\r\n//"; fetch("https://attacker.example")')[0]).toMatch(/fetch/)
	const nestedTemplates = 'const s = ' + '`${'.repeat(200) + 'x' + '}`'.repeat(200) + '`'
	expect(() => checkGameCodeForPublish(nestedTemplates)).not.toThrow()
	expect(checkGameCodeForPublish('a'.repeat(maxGameBytes + 1))[0]).toMatch(/2 MB/)
	// Multi-byte characters count as their UTF-8 byte length, not their string length
	expect(checkGameCodeForPublish('€'.repeat(Math.ceil(maxGameBytes / 3) + 1))[0]).toMatch(/2 MB/)
})
