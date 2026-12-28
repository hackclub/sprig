import { acceptCompletion, closeBracketsKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, historyKeymap, indentWithTab, insertNewlineAndIndent, redo } from '@codemirror/commands'
import { foldKeymap } from '@codemirror/language'
import { gotoLine, openSearchPanel, searchKeymap } from '@codemirror/search'
import type { Command, KeyBinding } from '@codemirror/view'
import { yUndoManagerKeymap } from 'y-codemirror.next'
import { goToProblem } from '../editor/problems'
import { formatDocument } from './format'

export const openReplacePanel: Command = view => {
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
		{ key: 'F8', run: () => { goToProblem(); return true }, shift: () => { goToProblem(true); return true }, preventDefault: true },
		{ key: 'Tab', run: acceptCompletion },
		...closeBracketsKeymap,
		...defaultKeymap.filter(({ key }) => !['Enter', 'Mod-Enter'].includes(key!)),
		...searchKeymap,
		// In a room, plain history would undo other people's edits
		...(collaborative ? yUndoManagerKeymap : [...historyKeymap, { key: 'Mod-Shift-z', run: redo, preventDefault: true }]),
		...foldKeymap,
		indentWithTab
	]
}
