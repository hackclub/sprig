import type { SyntaxNodeRef, Tree } from '@lezer/common'
import { extractLegendBitmaps } from '../engine/legend-extractor'
import { bitmaps, type EditorKind, editorKinds, editors, gamePlayerRef, openEditor } from '../state'
import type { FromTo } from './code-editor'

export type ReadCode = (from: number, to: number) => string

/** A bitmap`...`, map`...`, tune`...` or color`...`. from and to are its contents. */
export interface TemplateRange extends FromTo {
	kind: EditorKind
	nameFrom: number
	nameTo: number
}

const kindsByTag = new Map(editorKinds.map(kind => [editors[kind].label, kind]))
const tagKind = /(?:^|[^\w$.])(map|bitmap|tune|color)\s*$/

const templateAt = (node: SyntaxNodeRef, read: ReadCode): TemplateRange | null => {
	if (node.name !== 'TaggedTemplateExpression') return null
	const name = node.node.firstChild
	const string = name?.nextSibling
	if (name?.name !== 'VariableName' || string?.name !== 'TemplateString' || name.from === name.to) return null
	const kind = kindsByTag.get(read(name.from, name.to))
	const text = read(string.from, string.to)
	if (!kind || text.length < 2 || !text.endsWith('`')) return null
	return { kind, nameFrom: name.from, nameTo: name.to, from: string.from + 1, to: string.to - 1 }
}

export const findTemplates = (tree: Tree, read: ReadCode): TemplateRange[] => {
	const templates: TemplateRange[] = []
	tree.iterate({
		enter(node) {
			const template = templateAt(node, read)
			if (template) templates.push(template)
		}
	})
	return templates
}

/** Colors are too short to be worth folding */
export const isFoldable = ({ kind, from, to }: TemplateRange): boolean => kind !== 'palette' && from !== to

/** Opens the sprite, map, tune or color editor for a template */
export const openTemplate = (code: string, { kind, from, to }: TemplateRange): void => {
	if (editors[kind].needsBitmaps) {
		const extracted = extractLegendBitmaps(code)
		if (extracted.length > 0) bitmaps.value = extracted
		gamePlayerRef.value?.extractBitmaps(code)
	}
	openEditor.value = { kind, text: code.slice(from, to), editRange: { from, to } }
}

/** Whether a range that was moved along with an edit still is the contents of one template */
export const isTemplateIntact = ({ from, to }: FromTo, read: ReadCode, kind?: EditorKind): boolean => {
	if (from < 1 || read(from - 1, from) !== '`' || read(to, to + 1) !== '`' || read(from, to).includes('`')) return false
	if (kind === undefined) return true
	const tag = read(Math.max(0, from - 21), from - 1).match(tagKind)?.[1]
	return !!tag && kindsByTag.get(tag) === kind
}

/** Tells the open sprite, map, tune or color editor that its code changed elsewhere. Null means it's gone. */
export const updateOpenTemplate = (editRange: FromTo | null, read: ReadCode): void => {
	const open = openEditor.peek()
	if (!open) return
	openEditor.value = editRange && {
		...open,
		editRange,
		text: read(editRange.from, editRange.to),
		revision: (open.revision ?? 0) + 1
	}
}
