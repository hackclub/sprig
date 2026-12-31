import { languages, Range } from 'monaco-editor/editor'
import { formatEdits } from '../editor/format'
import { isOversizedSource } from '../utils/github-raw'

export const registerFormatting = () => languages.registerDocumentFormattingEditProvider('javascript', {
	displayName: 'Sprig',
	async provideDocumentFormattingEdits(model) {
		const value = model.getValue()
		if (isOversizedSource(value)) return []
		const edits = await formatEdits(value)
		return edits.map(({ from, to, insert }) => ({
			range: Range.fromPositions(model.getPositionAt(from), model.getPositionAt(to)),
			text: insert
		}))
	}
})
