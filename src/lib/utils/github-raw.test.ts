import { expect, test } from 'vitest'
import { normalizeSprigRawUrl, readTextWithLimit } from './github-raw'

test('only public Sprig raw source URLs are accepted', () => {
	expect(normalizeSprigRawUrl('https://raw.githubusercontent.com/hackclub/sprig/main/games/maze.js')).toBe('https://raw.githubusercontent.com/hackclub/sprig/main/games/maze.js')
	for (const url of [
		'http://raw.githubusercontent.com/hackclub/sprig/main/games/maze.js',
		'https://example.com/hackclub/sprig/main/games/maze.js',
		'https://raw.githubusercontent.com/other/repo/main/games/maze.js',
		'https://raw.githubusercontent.com/hackclub/sprig/main/../secret',
		'https://127.0.0.1/admin',
		'file:///etc/passwd',
		'not a url'
	]) expect(normalizeSprigRawUrl(url), url).toBeNull()
})

test('response reads stop at the source-size limit', async () => {
	expect(await readTextWithLimit(new Response('hello'), 5)).toBe('hello')
	expect(await readTextWithLimit(new Response('hello world'), 5)).toBeNull()
	expect(await readTextWithLimit(new Response('hello', { headers: { 'Content-Length': '100' } }), 5)).toBeNull()
})
