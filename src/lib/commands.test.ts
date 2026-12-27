import { expect, test } from 'vitest'
import { editorCommands, filterCommands } from './commands'
import { resolveTheme } from './state'

const labels = (query: string) => filterCommands(editorCommands, query).map(({ label }) => label)

test('finds commands by any of their words, in any order', () => {
	expect(labels('line go')).toEqual(['Go to line'])
	expect(labels('dark')).toEqual(['Theme: Dark'])
	expect(labels('nothing like this')).toEqual([])
	expect(labels('')).toHaveLength(editorCommands.length)
})

test('puts commands that start with the query first', () => {
	expect(labels('fold')[0]).toBe('Fold sprites, maps and tunes')
})

test('the system theme follows the system, and unknown themes fall back to light', () => {
	expect(resolveTheme('system', true)).toBe('dark')
	expect(resolveTheme('system', false)).toBe('light')
	expect(resolveTheme('busker', true)).toBe('busker')
	expect(resolveTheme('true', true)).toBe('light')
})
