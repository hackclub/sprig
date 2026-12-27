import { languages, Range } from 'monaco-editor/editor'
import { formatEdits } from '../editor/format'

export const registerFormatting = () => languages.registerDocumentFormattingEditProvider('javascript', {
	displayName: 'Sprig',
	async provideDocumentFormattingEdits(model) {
		const edits = await formatEdits(model.getValue())
		return edits.map(({ from, to, insert }) => ({
			range: Range.fromPositions(model.getPositionAt(from), model.getPositionAt(to)),
			text: insert
		}))
	}
})
