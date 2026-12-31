import { afterEach, expect, test, vi } from 'vitest'
import { shortcutGroups, shortcutsFor } from '../shortcuts'
import { canAutoFallback, resolveEngine } from './code-editor'

afterEach(() => {
	vi.unstubAllGlobals()
	vi.resetModules()
})

test('small and touch screens get CodeMirror, unless someone chose otherwise', () => {
	expect(resolveEngine(null, false)).toBe('monaco')
	expect(resolveEngine(null, true)).toBe('codemirror')
	expect(resolveEngine(null, false, 'lag')).toBe('codemirror')
	expect(resolveEngine(null, false, 'lag-dismissed')).toBe('codemirror')
	expect(resolveEngine('monaco', true, 'lag')).toBe('monaco')
	expect(resolveEngine('codemirror', false)).toBe('codemirror')
	expect(resolveEngine('something old', false)).toBe('monaco')
})

test('only auto-falls back when no editor was explicitly chosen', () => {
	expect(canAutoFallback(null)).toBe(true)
	expect(canAutoFallback('something old')).toBe(true)
	expect(canAutoFallback('monaco')).toBe(false)
	expect(canAutoFallback('codemirror')).toBe(false)
})

test('lag fallback keeps explicit choice separate, persists only after confirmation, and respects switching back', async () => {
	const store = new Map<string, string>()
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => { store.set(key, value) },
		removeItem: (key: string) => { store.delete(key) }
	})

	const mod = await import('./code-editor')
	mod.editorEngine.value = 'monaco'
	expect(mod.fallbackForLag()).toBe(true)
	expect(mod.editorEngine.value).toBe('codemirror')
	expect(mod.engineFallbackNotice.value).toBe('lag')
	// Not persisted until CodeMirror finishes loading
	expect(store.get('codeEditor')).toBeUndefined()
	expect(store.get('codeEditorFallback')).toBeUndefined()

	mod.confirmLagFallback()
	expect(store.get('codeEditor')).toBeUndefined()
	expect(store.get('codeEditorFallback')).toBe('lag')
	// Another tab without an explicit choice can still auto-fall back
	expect(mod.canAutoFallback()).toBe(true)

	// Dismissing hides the notice without promoting auto fallback to an explicit choice
	mod.dismissFallbackNotice()
	expect(mod.engineFallbackNotice.value).toBeNull()
	expect(store.get('codeEditorFallback')).toBe('lag-dismissed')
	expect(store.get('codeEditor')).toBeUndefined()

	// Confirming later doesn't overwrite a dismissal
	mod.confirmLagFallback()
	expect(store.get('codeEditorFallback')).toBe('lag-dismissed')

	// Switching back clears auto fallback, saves explicit choice, and disables future auto-fallback
	mod.chooseEngine('monaco')
	expect(mod.editorEngine.value).toBe('monaco')
	expect(mod.engineFallbackNotice.value).toBeNull()
	expect(store.get('codeEditor')).toBe('monaco')
	expect(store.get('codeEditorFallback')).toBeUndefined()
	expect(mod.canAutoFallback()).toBe(false)
	expect(mod.fallbackForLag()).toBe(false)
})

test('reverting a failed lag fallback restores Monaco without persisting and stops retries', async () => {
	const store = new Map<string, string>()
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => { store.set(key, value) },
		removeItem: (key: string) => { store.delete(key) }
	})

	const mod = await import('./code-editor')
	mod.editorEngine.value = 'monaco'
	expect(mod.fallbackForLag()).toBe(true)
	mod.revertLagFallback()
	expect(mod.editorEngine.value).toBe('monaco')
	expect(mod.engineFallbackNotice.value).toBeNull()
	expect(store.get('codeEditor')).toBeUndefined()
	expect(store.get('codeEditorFallback')).toBeUndefined()
	expect(mod.canAutoFallback()).toBe(false)
	expect(mod.fallbackForLag()).toBe(false)
})

test('switching back prevents re-fallback even when localStorage is blocked', async () => {
	vi.stubGlobal('localStorage', {
		getItem: () => { throw new Error('blocked') },
		setItem: () => { throw new Error('blocked') },
		removeItem: () => { throw new Error('blocked') }
	})

	const mod = await import('./code-editor')
	mod.editorEngine.value = 'monaco'
	expect(mod.fallbackForLag()).toBe(true)
	expect(mod.editorEngine.value).toBe('codemirror')

	mod.chooseEngine('monaco')
	expect(mod.canAutoFallback()).toBe(false)
	expect(mod.fallbackForLag()).toBe(false)
})

test('only shortcuts that work in the current editor are listed', () => {
	const labels = (engine: 'monaco' | 'codemirror') => shortcutsFor(engine).flatMap(({ shortcuts }) => shortcuts.map(({ label }) => label))
	expect(labels('monaco')).toContain('Rename everywhere')
	expect(labels('codemirror')).not.toContain('Rename everywhere')
	expect(new Set([...labels('monaco'), ...labels('codemirror')]).size).toBe(shortcutGroups.flatMap(group => group.shortcuts).length)
})
