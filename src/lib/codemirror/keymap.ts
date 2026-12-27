import { acceptCompletion, closeBracketsKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, historyKeymap, indentWithTab, insertNewlineAndIndent, redo } from '@codemirror/commands'
import { foldKeymap } from '@codemirror/language'
import { lintKeymap, previousDiagnostic } from '@codemirror/lint'
import { gotoLine, openSearchPanel, searchKeymap } from '@codemirror/search'
import type { Command, KeyBinding } from '@codemirror/view'
import { yUndoManagerKeymap } from 'y-codemirror.next'
import { showShortcuts } from '../state'
import { formatDocument } from './format'

const openReplacePanel: Command = view => {
	openSearchPanel(view)
	setTimeout(() => view.dom.querySelector<HTMLInputElement>('[name=replace]')?.select())
	return true
}

export const sprigKeymap = (onRun: () => void, collaborative: boolean): KeyBinding[] => {
	const run = () => { onRun(); return true }
	return [
		{ key: 'Mod-Enter', preventDefault: true, run },
		{ key: 'Enter', run: insertNewlineAndIndent, shift: run },
		{ key: 'Ctrl-g', run: gotoLine, preventDefault: true },
		{ key: 'Ctrl-h', mac: 'Mod-Alt-f', run: openReplacePanel, preventDefault: true },
		{ key: 'Shift-Alt-f', run: view => { void formatDocument(view); return true }, preventDefault: true },
		{ key: 'Shift-F8', run: previousDiagnostic, preventDefault: true },
		{ key: 'F1', run: () => (showShortcuts.value = true), preventDefault: true },
		{ key: 'Tab', run: acceptCompletion },
		...closeBracketsKeymap,
		...defaultKeymap.filter(({ key }) => !['Enter', 'Mod-Enter'].includes(key!)),
		...searchKeymap,
		// In a room, plain history would undo other people's edits
		...(collaborative ? yUndoManagerKeymap : [...historyKeymap, { key: 'Mod-Shift-z', run: redo, preventDefault: true }]),
		...foldKeymap,
		...lintKeymap,
		indentWithTab
	]
}
