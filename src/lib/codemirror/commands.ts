import { toggleComment } from '@codemirror/commands'
import { unfoldAll } from '@codemirror/language'
import { gotoLine, openSearchPanel, selectSelectionMatches } from '@codemirror/search'
import type { EditorView } from '@codemirror/view'
import { goToProblem } from '../editor/problems'
import type { Shortcut } from '../shortcuts'
import { foldAllTemplates } from './folds'
import { formatDocument } from './format'
import { openReplacePanel } from './keymap'

export interface Command extends Partial<Shortcut> {
	label: string
	run: (view: EditorView) => unknown
}

export const editorCommands: Command[] = [
	{ label: 'Format code', keys: 'Shift+Alt+F', run: formatDocument },
	{ label: 'Find', keys: 'Mod+F', run: openSearchPanel },
	{ label: 'Replace', keys: 'Ctrl+H', macKeys: 'Mod+Alt+F', run: openReplacePanel },
	{ label: 'Go to line', keys: 'Ctrl+G', run: gotoLine },
	{ label: 'Go to next problem', keys: 'F8', run: () => goToProblem() },
	{ label: 'Comment or uncomment', keys: 'Mod+/', run: toggleComment },
	{ label: 'Select every match', keys: 'Mod+Shift+L', run: selectSelectionMatches },
	{ label: 'Fold sprites, maps and tunes', run: foldAllTemplates },
	{ label: 'Unfold everything', run: unfoldAll }
]

/** Commands whose name contains every typed word, best matches first. */
export const filterCommands = (commands: Command[], query: string): Command[] => {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean)
	const matches = commands.filter(({ label }) => words.every(word => label.toLowerCase().includes(word)))
	const startsWithQuery = ({ label }: Command) => Number(!!words[0] && label.toLowerCase().startsWith(words[0]))
	return matches.sort((a, b) => startsWithQuery(b) - startsWithQuery(a))
}
