import { parser } from '@lezer/javascript'
import { describe, expect, test } from 'vitest'
import * as Y from 'yjs'
import { sprigApi } from '../editor/sprig-api'
import { findTemplates } from '../editor/templates'
import { indentRanges } from './fold-ranges'
import { isUsefulProblem } from './name-problems'
import { findQuickFixes } from './quick-fix-items'
import { shareUndo } from './room-undo'
import { applyChanges, deltaToEdits } from './room-edits'
import { toMonacoSnippet } from './snippets'
import { sprigTypes } from './sprig-types'
import { isDrawable, templateDimensions } from './thumbnails'

test('types cover everything Sprig provides', () => {
	for (const { name, description } of sprigApi) {
		expect(sprigTypes).toContain(`declare function ${name}(`)
		expect(sprigTypes).toContain(description)
	}
	expect(sprigTypes).not.toContain('undefined')
})

test('snippets get numbered placeholders', () => {
	expect(toMonacoSnippet('addSprite(${x}, ${y}, ${type})')).toBe('addSprite(${1:x}, ${2:y}, ${3:type})')
	expect(toMonacoSnippet('${name} = ${name}${}')).toBe('${1:name} = ${1:name}$0')
	expect(toMonacoSnippet('f(${2:two}, ${a}, ${1:one}, ${a})')).toBe('f(${2:two}, ${3:a}, ${1:one}, ${3:a})')
	expect(toMonacoSnippet(sprigApi.find(({ name }) => name === 'addText')!.snippet))
		.toBe('addText("${3:text}", { x: ${1:1}, y: ${2:1}, color: color`3` })')
})

describe('folding', () => {
	const fold = (code: string) => {
		const lineAt = (offset: number) => code.slice(0, offset).split('\n').length
		const templates = findTemplates(parser.parse(code), (from, to) => code.slice(from, to))
			.map(({ from, to }) => ({ start: lineAt(from), end: lineAt(to) }))
		return indentRanges(code.split('\n'), templates)
	}

	test('follows indentation and skips blank lines', () => {
		expect(fold('if (a) {\n  b()\n\n  if (c) {\n    d()\n  }\n}')).toEqual([{ start: 1, end: 6 }, { start: 4, end: 5 }])
	})

	test('sprites belong to the block around them', () => {
		// Monaco drops ranges that only partly overlap
		expect(fold('setLegend(\n  [ p, bitmap`\n00\n00` ]\n)')).toEqual([{ start: 1, end: 4 }])
	})

	test('measures tabs to the next tab stop', () => {
		const lines = 'if (ready) {\n\tfoo()\n    bar()\n}'.split('\n')
		expect(indentRanges(lines, [])).toEqual([{ start: 1, end: 3 }])
		expect(indentRanges(lines, [], 2)).toEqual([
			{ start: 1, end: 3 },
			{ start: 2, end: 3 }
		])
	})
})

test('only names that are certainly wrong are reported', () => {
	expect(isUsefulProblem({ code: 2304, messageText: "Cannot find name 'playr'." })).toBe(true)
	expect(isUsefulProblem({ code: 2304, messageText: "Cannot find name 'window'." })).toBe(false)
	expect(isUsefulProblem({ code: 2552, messageText: "Cannot find name 'Image'. Did you mean 'ImageData'?" })).toBe(false)
	expect(isUsefulProblem({ code: 2448, messageText: "Block-scoped variable 'Image' used before its declaration." })).toBe(true)
	expect(isUsefulProblem({ code: 2588, messageText: "Cannot assign to 'Image' because it is a constant." })).toBe(true)
	expect(isUsefulProblem({ code: 2339, messageText: "Property 'foo' does not exist on type 'Sprite'." })).toBe(false)
})

test('half-typed sprites are not drawn', () => {
	expect(isDrawable('\n00\n.3')).toBe(true)
	expect(isDrawable('\n00\n.')).toBe(false)
	expect(isDrawable('0?')).toBe(false)
	expect(isDrawable('')).toBe(false)
})

test('template dimensions detect uneven rows', () => {
	expect(templateDimensions('\n000\n.3.')).toEqual({ width: 3, height: 2, uneven: false })
	expect(templateDimensions('\n00\n...')).toEqual({ width: 3, height: 2, uneven: true })
	expect(templateDimensions('   ')).toBeNull()
})

test('preview generation rejects unbounded templates before allocating canvases', () => {
	expect(isDrawable('0'.repeat(70_000))).toBe(false)
	expect(isDrawable('0'.repeat(257))).toBe(false)
	expect(templateDimensions('0'.repeat(5000))).toBeNull()
	expect(templateDimensions('0\n'.repeat(5000))).toBeNull()
})

test('quick fixes close open templates and fix invalid input keys', () => {
	const openCode = 'const a = map`\np.\n.g\nsetMap(a)'
	const openFixes = findQuickFixes(openCode, parser.parse(openCode), 10, 14)
	expect(openFixes).toHaveLength(1)
	expect(openFixes[0]).toMatchObject({ title: 'Close this map with `', text: '`', isPreferred: true })
	expect(openCode.slice(0, openFixes[0]!.from) + openFixes[0]!.text + openCode.slice(openFixes[0]!.to)).toBe('const a = map`\np.\n.g`\nsetMap(a)')

	const keyCode = "onInput('x', () => {})"
	const keyFixes = findQuickFixes(keyCode, parser.parse(keyCode), 9, 10)
	expect(keyFixes.map(fix => fix.text)).toEqual(["'w'", "'s'", "'a'", "'d'", "'i'", "'j'", "'k'", "'l'"])
	expect(findQuickFixes("onInput('w', () => {})", parser.parse("onInput('w', () => {})"), 9, 10)).toEqual([])
})

describe('rooms', () => {
	const applyEdits = (code: string, edits: ReturnType<typeof deltaToEdits>) =>
		edits.reduceRight((result, { from, to, text }) => result.slice(0, from) + text + result.slice(to), code)

	test('changes from others turn into edits', () => {
		const doc = new Y.Doc()
		const text = doc.getText()
		text.insert(0, 'const a = 1\nconst b = 2\n')
		let code = text.toString()
		text.observe(event => { code = applyEdits(code, deltaToEdits(event.delta)) })

		doc.transact(() => {
			text.delete(6, 1)
			text.insert(6, 'hero')
			text.insert(0, '// hi\n')
			text.delete(text.length - 3, 2)
		})
		expect(code).toBe('// hi\nconst hero = 1\nconst b =\n')
		expect(code).toBe(text.toString())
	})

	test('a replacement is one edit', () => {
		expect(deltaToEdits([{ retain: 2 }, { insert: 'new' }, { delete: 3 }])).toEqual([{ from: 2, to: 5, text: 'new' }])
		expect(deltaToEdits([{ delete: 3 }, { insert: 'new' }])).toEqual([{ from: 0, to: 3, text: 'new' }])
	})

	test('edits with several cursors all land in the right place', () => {
		const text = new Y.Doc().getText()
		text.insert(0, 'a b c')
		applyChanges(text, [
			{ rangeOffset: 0, rangeLength: 1, text: 'first' },
			{ rangeOffset: 4, rangeLength: 1, text: 'last' },
			{ rangeOffset: 2, rangeLength: 0, text: '_' }
		], null)
		expect(text.toString()).toBe('first _b last')
	})

	test('undo and redo go through the shared history', () => {
		const calls: string[] = []
		const model = {
			undo: () => { calls.push('local-undo') },
			redo: () => { calls.push('local-redo') }
		}
		const undoManager = {
			undo: () => { calls.push('shared-undo') },
			redo: () => { calls.push('shared-redo') }
		} as unknown as Y.UndoManager
		const shared = shareUndo(model, undoManager)
		model.undo()
		model.redo()
		shared.dispose()
		model.undo()
		expect(calls).toEqual(['shared-undo', 'shared-redo', 'local-undo'])
	})
})
