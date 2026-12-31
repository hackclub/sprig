import { CompletionContext } from '@codemirror/autocomplete'
import { history, undo } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { codeFolding, ensureSyntaxTree, foldedRanges, foldEffect } from '@codemirror/language'
import { EditorState, type TransactionSpec } from '@codemirror/state'
import { afterEach, describe, expect, test } from 'vitest'
import { baseEngine } from '../../../engine/src/base'
import { checkSyntax } from '../engine/syntax-check'
import { openEditor } from '../state'
import { completeSprig } from './completions'
import { keepReplacedFolds } from './folds'
import { formatCode, whitespaceChanges } from '../editor/format'
import { createEditorState } from './init'
import { guideCount } from './indent-guides'
import { closeTemplates } from '../editor/open-templates'
import { inputKeyDiagnostics, inputKeyDiagnosticsForCode, runtimeDiagnostics, runtimeErrorField, setRuntimeErrors, syntaxDiagnostic } from './lint'
import { mapTemplateRange } from './open-template'
import { activeCall, signatureParameters } from './signature-help'
import { sprigApiByName } from '../editor/sprig-api'
import { templateRanges } from './widgets'

// CodeMirror gives up on its first parse after 20ms, which a busy machine can exceed
const fullyParsed = (state: EditorState) => {
	ensureSyntaxTree(state, state.doc.length, 5000)
	return state.update({}).state
}

const jsState = (doc: string) => fullyParsed(EditorState.create({ doc, extensions: [javascript(), runtimeErrorField] }))
const editorState = (doc: string) => fullyParsed(createEditorState(doc))

/** Completion labels at the | in the code */
const complete = (code: string, explicit = false) => {
	const pos = code.indexOf('|')
	const result = completeSprig(new CompletionContext(jsState(code.replace('|', '')), pos, explicit))
	return result && { from: result.from, labels: result.options.map(({ label }) => label) }
}

const foldsOf = (state: EditorState) => {
	const folds: string[] = []
	foldedRanges(state).between(0, state.doc.length, (from, to) => { folds.push(state.sliceDoc(from, to)) })
	return folds
}

describe('completions', () => {
	test('suggests the Sprig API for plain identifiers', () => {
		expect(complete('setM|')?.labels).toContain('setMap')
		expect(complete('|')).toBeNull()
		expect(complete('|', true)?.labels).toContain('setMap')
	})

	test('documents every function the engine provides', () => {
		for (const name of Object.keys(baseEngine().api)) {
			if (typeof (baseEngine().api as any)[name] === 'function') expect(sprigApiByName.has(name), name).toBe(true)
		}
	})

	test('stays quiet in comments, bitmaps and new variable names', () => {
		expect(complete('// setM|')).toBeNull()
		expect(complete('bitmap`\n..set|`')).toBeNull()
		expect(complete('const set|')).toBeNull()
	})

	test('suggests buttons only for the first argument of onInput', () => {
		expect(complete('onInput("|", () => {})')).toEqual({ from: 9, labels: ['w', 's', 'a', 'd', 'i', 'j', 'k', 'l'] })
		expect(complete('addText("|")')).toBeNull()
		expect(complete('onInput("w", "|")')).toBeNull()
	})

	test('suggests members that fit what comes before the dot', () => {
		expect(complete('getFirst(p).|')?.labels).toContain('remove')
		expect(complete('getAll(p).|')?.labels).toContain('forEach')
		expect(complete('getAll(p).|')?.labels).not.toContain('remove')
		expect(complete('Math.|')).toBeNull()
	})
})

describe('problems', () => {
	test('accepts valid games and locates syntax errors', () => {
		expect(checkSyntax('const p = "p"\nsetLegend([ p, bitmap`.` ])')).toBeNull()
		expect(checkSyntax('const a = 1\nconst b = = 2')).toEqual({ message: 'Unexpected token', line: 2, column: 10 })
	})

	test('locates redeclared engine functions and stray backticks', () => {
		expect(checkSyntax('\nfunction addText() {}')).toMatchObject({ message: 'Cannot redeclare built-in function: addText', line: 2, column: 0 })
		expect(checkSyntax('\nlet a = "`"')).toMatchObject({ line: 2, column: 8 })
	})

	test('always points at something inside the document', () => {
		const { doc } = jsState('foo(')
		for (const problem of [{ line: 1, column: 4 }, { line: 9, column: 90 }]) {
			const { from, to } = syntaxDiagnostic(doc, { message: '', ...problem })
			expect(from).toBeLessThan(to)
			expect(to).toBeLessThanOrEqual(doc.length)
		}
	})

	test('ignores runtime errors on lines that no longer exist', () => {
		const { doc } = jsState('a\n  b()')
		const error = (line: number) => ({ raw: null, description: 'Error: no\n    at eval', line })
		expect(runtimeDiagnostics(doc, [error(2), error(3), error(0), error(-1)])).toMatchObject([{ from: 4, to: 7, message: 'Error: no' }])
	})

	test('runtime errors follow their code through edits', () => {
		let state = jsState('a()\nb()')
		state = state.update({ effects: setRuntimeErrors.of([{ raw: null, description: 'Error: no', line: 2 }]) }).state
		state = state.update({ changes: { from: 0, insert: '\n\n' } }).state
		const [found] = state.field(runtimeErrorField)
		expect(state.sliceDoc(found!.from, found!.to)).toBe('b()')
		state = state.update({ changes: { from: 0, to: state.doc.length } }).state
		expect(state.field(runtimeErrorField)).toEqual([])
	})

	test('warns about buttons Sprig does not have', () => {
		expect(inputKeyDiagnostics(jsState('onInput("w", f); onInput("x", f); log("x")'))).toMatchObject([{ from: 25, to: 28, severity: 'warning' }])
	})

	test('still finds bad buttons after an unclosed map', () => {
		const code = 'const a = map`\n..\nonInput("x", () => {})'
		expect(inputKeyDiagnosticsForCode(code)).toEqual([])
		const closed = closeTemplates(code).code
		expect(inputKeyDiagnosticsForCode(closed)).toMatchObject([{ severity: 'warning', message: expect.stringContaining('"x"') }])
	})
})

describe('formatting', () => {
	test('only touches whitespace', () => {
		expect(whitespaceChanges('a  b\nc', 'a b\n  c')).toEqual([{ from: 1, to: 3, insert: ' ' }, { from: 4, to: 5, insert: '\n  ' }])
		expect(whitespaceChanges('ab ', 'ab')).toEqual([{ from: 2, to: 3, insert: '' }])
		expect(whitespaceChanges('ab', 'ac')).toBeNull()
		expect(whitespaceChanges('ab', 'abc')).toBeNull()
	})

	test('formats code without changing maps', async () => {
		const before = 'const m = map`\n..p\n  ...`\nif(a){\nb()\n}'
		const after = await formatCode(before)
		expect(after).toContain('map`\n..p\n  ...`')
		expect(after).toContain('if (a) {\n  b()\n}')
		const changes = whitespaceChanges(before, after)!
		expect(EditorState.create({ doc: before }).update({ changes }).state.doc.toString()).toBe(after)
	})
})

describe('templates', () => {
	const code = 'const c = color`3`\nconst a = bitmap`\n..`\nconst b = bitmap`\n..`\nonInput("w", () => {})'
	const apply = (state: EditorState, spec: TransactionSpec) => state.update(spec).state
	afterEach(() => { openEditor.value = null })

	test('are found along with their kind', () => {
		const state = editorState(code)
		expect(templateRanges(state).map(({ kind, from, to }) => [kind, state.sliceDoc(from, to)])).toEqual([
			['palette', '3'], ['bitmap', '\n..'], ['bitmap', '\n..']
		])
	})

	test('are not looked up again when only the cursor moves', () => {
		const state = editorState(code)
		expect(templateRanges(apply(state, { selection: { anchor: 3 } }))).toBe(templateRanges(state))
	})

	test('stay folded when their contents are replaced, and on undo', () => {
		let state = EditorState.create({ doc: code, extensions: [javascript(), history(), keepReplacedFolds, codeFolding()] })
		const from = code.indexOf('`\n..`') + 1
		state = apply(state, { effects: foldEffect.of({ from, to: from + 3 }) })
		state = apply(state, { changes: { from, to: from + 3, insert: '\n00\n11' } })
		expect(foldsOf(state)).toEqual(['\n00\n11'])
		undo({ state, dispatch: transaction => { state = transaction.state } })
		expect(foldsOf(state)).toEqual(['\n..'])
	})

	test('are followed through outside edits, even next to an identical one', () => {
		const state = editorState(code)
		const second = templateRanges(state)[2]!
		const above = state.update({ changes: { from: 0, insert: '// hi\n' } })
		expect(mapTemplateRange(second, above.changes, above.newDoc)).toEqual({ from: second.from + 6, to: second.to + 6 })
		expect(mapTemplateRange(second, above.changes, above.newDoc, 'bitmap')).toEqual({ from: second.from + 6, to: second.to + 6 })
		expect(mapTemplateRange(second, above.changes, above.newDoc, 'map')).toBeNull()
		const inside = state.update({ changes: { from: second.to, insert: '\n33' } })
		expect(mapTemplateRange(second, inside.changes, inside.newDoc)).toEqual({ from: second.from, to: second.to + 3 })
		const deleted = state.update({ changes: { from: second.from - 7, to: second.to + 1 } })
		expect(mapTemplateRange(second, deleted.changes, deleted.newDoc)).toBeNull()
	})
})

describe('signature help', () => {
	const callAt = (code: string) => {
		const pos = code.indexOf('|')
		const state = jsState(code.replace('|', ''))
		const call = activeCall(state.update({ selection: { anchor: pos } }).state)
		return call && [call.entry.name, call.index]
	}

	test('splits parameters without breaking up objects', () => {
		expect(signatureParameters('addText(text, { x, y, color })')).toEqual(['text', '{ x, y, color }'])
		expect(signatureParameters('width()')).toEqual([])
	})

	test('knows which parameter the cursor is at', () => {
		expect(callAt('addSprite(|)')).toEqual(['addSprite', 0])
		expect(callAt('addSprite(1, 2, |)')).toEqual(['addSprite', 2])
		expect(callAt('addText("a", { x: 1, | })')).toEqual(['addText', 1])
	})

	test('ignores other functions, callback bodies and places outside the call', () => {
		for (const code of ['foo(|)', 'addSprite(1)|', '|addSprite(1)', 'onInput("w", () => { | })']) expect(callAt(code), code).toBeNull()
	})
})

test('indent guides carry on through blank lines', () => {
	const state = jsState('a(() => {\n  b()\n\n    c()\n})\n')
	expect([1, 2, 3, 4, 5, 6].map(line => guideCount(state, line))).toEqual([0, 1, 2, 2, 0, 0])
})

test('indent guides count tabs to the next tab stop', () => {
	const state = EditorState.create({ doc: ' \tfoo()', extensions: [javascript(), EditorState.tabSize.of(4)] })
	expect(guideCount(state, 1)).toBe(2)
})
