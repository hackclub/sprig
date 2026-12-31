import { describe, expect, test } from 'vitest'
import { closeTemplates } from './open-templates'
import { nextProblem } from './problems'

describe('missing backticks', () => {
	const check = (code: string) => {
		const result = closeTemplates(code)
		expect(result.code).toHaveLength(code.length)
		expect(result.code.split('\n').length).toBe(code.split('\n').length)
		return { code: result.code, open: result.open.map(({ from, to }) => code.slice(from, to)) }
	}

	test('finished code is left alone', () => {
		for (const code of [
			'setMap(map`\np.\n.g`)',
			'const levels = [\n  map`\n..`,\n  map`\n..`\n]',
			'color`3`; tune`\n500: C4~500,\n500`',
			'// it\'s a map` in a comment\nconst a = "bitmap`"',
			'map`\n.map\nmap`',
			'map`\n  map`',
			'map`f()map`',
			'if (ready) /map`/.test(s)',
			'const re = /map`/; f(`b`)',
			'const text = `a map`; f(`b`)',
			'const text = `a ${ `map` } b`'
		]) expect(check(code)).toEqual({ code, open: [] })
	})

	test('a tag after the opening backtick is not part of the range', () => {
		expect(closeTemplates('map`map').open[0]).toMatchObject({ from: 0, kind: 'map' })
	})

	test('a map ends where its rows do', () => {
		expect(check('const a = map`\np.\n.g\nsetMap(a)\nonInput("w", () => {})')).toEqual({
			code: 'const a = map`\np.\n.`\nsetMap(a)\nonInput("w", () => {})', open: ['map`']
		})
	})

	test('later sprites and maps still work', () => {
		expect(check('setLegend(\n  [ p, bitmap`\n00\n00 ],\n  [ q, bitmap`\n11` ]\n)')).toEqual({
			code: 'setLegend(\n  [ p, bitmap`\n00\n0` ],\n  [ q, bitmap`\n11` ]\n)', open: ['bitmap`']
		})
	})

	test('two at once', () => {
		expect(check('const a = map`\n..\nconst b = map`\n..\nfoo()').open).toEqual(['map`', 'map`'])
	})

	test('colors and tunes', () => {
		expect(check('addText("a", { color: color`3 })\nfoo(').code).toBe('addText("a", { color: color`` })\nfoo(')
		expect(check('const t = tune`\n500: C4~500,\n500\nplayTune(t)').code).toBe('const t = tune`\n500: C4~500,\n50`\nplayTune(t)')
	})

	test('nothing in it yet', () => {
		expect(check('const a = map`\nsetMap(a)').code).toBe('const a = map \nsetMap(a)')
	})

	test('whitespace-heavy tune rows finish quickly', () => {
		const start = performance.now()
		closeTemplates(`const t = tune\`\n0${' '.repeat(20_000)}x`)
		expect(performance.now() - start).toBeLessThan(200)
	})
})

test('stepping through problems', () => {
	const at = (line: number, column: number) => ({ line, column, message: '', severity: 'error' as const })
	const all = [at(2, 1), at(2, 8), at(5, 3)]
	expect(nextProblem(all, at(1, 1), false)).toBe(all[0])
	expect(nextProblem(all, at(2, 1), false)).toBe(all[1])
	expect(nextProblem(all, at(5, 3), false)).toBe(all[0])
	expect(nextProblem(all, at(5, 3), true)).toBe(all[1])
	expect(nextProblem(all, at(2, 1), true)).toBe(all[2])
	expect(nextProblem([], at(1, 1), false)).toBeUndefined()
})
