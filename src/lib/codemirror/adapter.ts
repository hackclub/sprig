import { gotoLine } from '@codemirror/search'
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
	goToLine(line, column) {
		narrowPane.value = 'code'
		const target = view.state.doc.line(Math.max(1, Math.min(view.state.doc.lines, line)))
		const anchor = target.from + (column ? Math.min(column - 1, target.length) : target.text.length - target.text.trimStart().length)
		view.dispatch({
			selection: { anchor },
			effects: EditorView.scrollIntoView(anchor, { y: 'center' })
		})
		view.focus()
	},
	foldTemplates: () => foldAllTemplates(view),
	openGoToLine() {
		narrowPane.value = 'code'
		view.focus()
		gotoLine(view)
	},
	format: () => formatDocument(view),
	showCommands: () => { showCommands.value = true }
})
