import { languages } from 'monaco-editor/editor'
import { isFoldable } from '../editor/templates'
import { indentRanges, type LineRange } from './fold-ranges'
import { parseModel } from './parse'

/** Marks sprites, maps and tunes as regions, so they can all be folded in one go */
export const registerFolding = () => languages.registerFoldingRangeProvider('javascript', {
	provideFoldingRanges(model) {
		const templates: LineRange[] = parseModel(model).templates.filter(isFoldable).map(({ from, to }) => ({
			start: model.getPositionAt(from).lineNumber,
			end: model.getPositionAt(to).lineNumber
		})).filter(({ start, end }) => end > start)
		return [
			...templates.map(range => ({ ...range, kind: languages.FoldingRangeKind.Region })),
			...indentRanges(model.getLinesContent(), templates, model.getOptions().tabSize)
		]
	}
})
