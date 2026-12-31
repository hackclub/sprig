import type { Tree } from '@lezer/common'
import { parser } from '@lezer/javascript'
import type { editor } from 'monaco-editor/editor'
import { findTemplates, type ReadCode, type TemplateRange } from '../editor/templates'
import { maxSprigSourceBytes } from '../utils/github-raw'

interface ParsedCode {
	version: number
	tree: Tree
	read: ReadCode
	templates: TemplateRange[]
}

const parsed = new WeakMap<editor.ITextModel, ParsedCode>()

/** The syntax tree of the code as it is now, parsed again only after a change */
export const parseModel = (model: editor.ITextModel): ParsedCode => {
	const version = model.getVersionId()
	const known = parsed.get(model)
	if (known?.version === version) return known

	const code = model.getValue()
	const read: ReadCode = (from, to) => code.slice(from, to)
	if (new TextEncoder().encode(code).byteLength > maxSprigSourceBytes)
		return { version, tree: parser.parse(''), read, templates: [] }
	const tree = parser.parse(code)
	const result = { version, tree, read, templates: findTemplates(tree, read) }
	parsed.set(model, result)
	return result
}
