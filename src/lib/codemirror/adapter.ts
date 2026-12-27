import { nextDiagnostic } from '@codemirror/lint'
import { EditorView } from '@codemirror/view'
import type { CodeEditor } from '../editor/code-editor'
import { narrowPane, showCommands } from '../state'
import { foldAllTemplates } from './folds'
import { formatDocument } from './format'
import { templateEdit } from './open-template'

export const codeMirrorEditor = (view: EditorView): CodeEditor => ({
	getCode: () => view.state.doc.toString(),
	getSelection() {
		const { from, to } = view.state.selection.main
		return { from, to }
	},
	setCode: code => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } }),
	replaceTemplate: ({ from, to }, insert) => view.dispatch({
		changes: { from, to, insert },
		annotations: templateEdit.of(true),
		userEvent: 'input.template'
	}),
	focus: () => view.focus(),
	goToLine(line) {
		narrowPane.value = 'code'
		const target = view.state.doc.line(Math.max(1, Math.min(view.state.doc.lines, line)))
		view.dispatch({
			selection: { anchor: target.from + target.text.length - target.text.trimStart().length },
			effects: EditorView.scrollIntoView(target.from, { y: 'center' })
		})
		view.focus()
	},
	goToNextProblem() {
		nextDiagnostic(view)
		view.focus()
	},
	foldTemplates: () => foldAllTemplates(view),
	format: () => formatDocument(view),
	showCommands: () => { showCommands.value = true }
})
