import type { EditorEngine } from './editor/code-editor'

export interface Shortcut {
	keys: string
	macKeys?: string
	label: string
	/** Set if only one of the code editors has it */
	engine?: EditorEngine
}

export const shortcutGroups: { title: string, shortcuts: Shortcut[] }[] = [
	{
		title: 'Game',
		shortcuts: [
			{ keys: 'Shift+Enter', label: 'Run' },
			{ keys: 'Mod+Enter', label: 'Run (works anywhere on the page)' },
			{ keys: 'Esc', label: 'Go back to the code from the game' }
		]
	},
	{
		title: 'Editing',
		shortcuts: [
			{ keys: 'Ctrl+Space', label: 'Show suggestions' },
			{ keys: 'Alt+Enter', label: 'Edit the sprite, map, tune or color at the cursor', engine: 'monaco' },
			{ keys: 'F2', label: 'Rename everywhere', engine: 'monaco' },
			{ keys: 'Shift+Alt+F', label: 'Format code' },
			{ keys: 'Mod+/', label: 'Comment or uncomment' },
			{ keys: 'Alt+↑ / Alt+↓', label: 'Move line up or down' },
			{ keys: 'Shift+Alt+↑ / Shift+Alt+↓', label: 'Copy line up or down' },
			{ keys: 'Mod+Shift+K', label: 'Delete line' },
			{ keys: 'Mod+Z', label: 'Undo' },
			{ keys: 'Mod+Shift+Z', label: 'Redo' }
		]
	},
	{
		title: 'Multiple cursors',
		shortcuts: [
			{ keys: 'Alt+Click', label: 'Add a cursor' },
			{ keys: 'Mod+D', label: 'Select the next match' },
			{ keys: 'Mod+Shift+L', label: 'Select every match' },
			{ keys: 'Mod+Alt+↑ / Mod+Alt+↓', label: 'Add a cursor above or below' }
		]
	},
	{
		title: 'Finding things',
		shortcuts: [
			{ keys: 'Mod+F', label: 'Find' },
			{ keys: 'Ctrl+H', macKeys: 'Mod+Alt+F', label: 'Replace' },
			{ keys: 'Ctrl+G', label: 'Go to line' },
			{ keys: 'F12', label: 'Go to definition', engine: 'monaco' },
			{ keys: 'Mod+Shift+O', label: 'Go to a function or variable', engine: 'monaco' },
			{ keys: 'F8 / Shift+F8', label: 'Next or previous problem' }
		]
	},
	{
		title: 'Keyboard access',
		shortcuts: [
			{ keys: 'Esc then Tab', label: 'Leave the code editor', engine: 'codemirror' },
			{ keys: 'Ctrl+M', macKeys: 'Ctrl+Shift+M', label: 'Make Tab leave the code editor', engine: 'monaco' },
			{ keys: 'F1', label: 'Search every command' }
		]
	}
]

export const shortcutsFor = (engine: EditorEngine | null) => shortcutGroups.map(({ title, shortcuts }) => ({
	title,
	shortcuts: shortcuts.filter(shortcut => !shortcut.engine || shortcut.engine === engine)
}))

export const formatKeys = ({ keys, macKeys }: Shortcut, mac: boolean): string =>
	mac
		? (macKeys ?? keys).replaceAll('Mod', '⌘').replaceAll('Alt', '⌥').replaceAll('Shift', '⇧').replaceAll('Ctrl', '⌃').replaceAll('+', '')
		: keys.replaceAll('Mod', 'Ctrl')
