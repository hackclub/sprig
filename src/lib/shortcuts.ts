export interface Shortcut {
	keys: string
	macKeys?: string
	label: string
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
			{ keys: 'F8 / Shift+F8', label: 'Next or previous problem' }
		]
	},
	{
		title: 'Keyboard access',
		shortcuts: [
			{ keys: 'Esc then Tab', label: 'Leave the code editor' },
			{ keys: 'F1', label: 'Show these shortcuts' }
		]
	}
]

export const formatKeys = ({ keys, macKeys }: Shortcut, mac: boolean): string =>
	mac
		? (macKeys ?? keys).replaceAll('Mod', '⌘').replaceAll('Alt', '⌥').replaceAll('Shift', '⇧').replaceAll('Ctrl', '⌃').replaceAll('+', '')
		: keys.replaceAll('Mod', 'Ctrl')
