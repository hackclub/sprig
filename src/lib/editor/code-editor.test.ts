import { expect, test } from 'vitest'
import { shortcutGroups, shortcutsFor } from '../shortcuts'
import { resolveEngine } from './code-editor'

test('small and touch screens get CodeMirror, unless someone chose otherwise', () => {
	expect(resolveEngine(null, false)).toBe('monaco')
	expect(resolveEngine(null, true)).toBe('codemirror')
	expect(resolveEngine('monaco', true)).toBe('monaco')
	expect(resolveEngine('codemirror', false)).toBe('codemirror')
	expect(resolveEngine('something old', false)).toBe('monaco')
})

test('only shortcuts that work in the current editor are listed', () => {
	const labels = (engine: 'monaco' | 'codemirror') => shortcutsFor(engine).flatMap(({ shortcuts }) => shortcuts.map(({ label }) => label))
	expect(labels('monaco')).toContain('Rename everywhere')
	expect(labels('codemirror')).not.toContain('Rename everywhere')
	expect(new Set([...labels('monaco'), ...labels('codemirror')]).size).toBe(shortcutGroups.flatMap(group => group.shortcuts).length)
})
