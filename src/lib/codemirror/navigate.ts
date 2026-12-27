import { EditorView } from '@codemirror/view'
import { codeMirror, narrowPane } from '../state'

export const goToLine = (line: number): void => {
	const view = codeMirror.value
	if (!view) return
	narrowPane.value = 'code'
	const target = view.state.doc.line(Math.max(1, Math.min(view.state.doc.lines, line)))
	view.dispatch({
		selection: { anchor: target.from + target.text.length - target.text.trimStart().length },
		effects: EditorView.scrollIntoView(target.from, { y: 'center' })
	})
	view.focus()
}
