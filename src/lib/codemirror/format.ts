import type { EditorView } from '@codemirror/view'
import { formatEdits } from '../editor/format'

export const formatDocument = async (view: EditorView): Promise<void> => {
	const { doc } = view.state
	const changes = await formatEdits(doc.toString())
	if (view.state.doc === doc && changes.length) view.dispatch({ changes, userEvent: 'input.format', scrollIntoView: true })
}
