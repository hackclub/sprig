import type { editor as monacoEditor } from 'monaco-editor/editor'
import type { CodeEditor } from '../editor/code-editor'
import { narrowPane } from '../state'
import type { Templates } from './templates'

export const monacoCodeEditor = (editor: monacoEditor.IStandaloneCodeEditor, model: monacoEditor.ITextModel, templates: Templates): CodeEditor => {
	const runCommand = (id: string) => editor.trigger('sprig', id, null)

	return {
		getCode: () => model.getValue(),
		getSelection() {
			const selection = editor.getSelection()!
			return { from: model.getOffsetAt(selection.getStartPosition()), to: model.getOffsetAt(selection.getEndPosition()) }
		},
		setCode(code) {
			editor.pushUndoStop()
			editor.executeEdits('sprig', [{ range: model.getFullModelRange(), text: code }])
			editor.pushUndoStop()
		},
		replaceTemplate: templates.replace,
		focus: () => editor.focus(),
		goToLine(line, column) {
			narrowPane.value = 'code'
			const lineNumber = Math.max(1, Math.min(model.getLineCount(), line))
			editor.setPosition({ lineNumber, column: column ?? (model.getLineFirstNonWhitespaceColumn(lineNumber) || 1) })
			editor.revealLineInCenterIfOutsideViewport(lineNumber)
			editor.focus()
		},
		foldTemplates: () => runCommand('editor.foldAllMarkerRegions'),
		openGoToLine() {
			editor.focus()
			runCommand('editor.action.gotoLine')
		},
		format: async () => { await editor.getAction('editor.action.formatDocument')?.run() },
		showCommands() {
			editor.focus()
			runCommand('editor.action.quickCommand')
		}
	}
}
