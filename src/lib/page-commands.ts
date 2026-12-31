import { chooseEngine, editorEngine, engineNames, otherEngine, type PageCommand } from './editor/code-editor'
import { muted, showShortcuts, switchTheme, themeNames, type ThemePreference } from './state'

/** Commands that work the same in every code editor */
export const sharedCommands: PageCommand[] = [
	{ label: 'Turn game sound on or off', run: () => { muted.value = !muted.value } },
	...(Object.keys(themeNames) as ThemePreference[]).map(name => ({ label: `Theme: ${themeNames[name]}`, run: () => switchTheme(name) })),
	{ label: 'Keyboard shortcuts', run: () => { showShortcuts.value = true } }
]

export const switchEngineCommand = (): PageCommand => {
	const engine = otherEngine(editorEngine.value)
	return { label: `Switch to the ${engineNames[engine]}`, run: () => chooseEngine(engine) }
}
