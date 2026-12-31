import { signal } from '@preact/signals'

export interface FromTo {
	from: number
	to: number
}

/** What the rest of the page can do with the code, whichever editor is showing it */
export interface CodeEditor {
	getCode(): string
	getSelection(): FromTo
	/** Swaps out the whole game. Can be undone. */
	setCode(code: string): void
	/** Changes part of the code without moving anything else, like when a sprite is drawn */
	replaceTemplate(range: FromTo, text: string): void
	focus(): void
	/** Without a column, the cursor goes to the first letter on the line */
	goToLine(line: number, column?: number): void
	openGoToLine(): void
	foldTemplates(): void
	format(): Promise<void>
	showCommands(): void
}

export interface PageCommand {
	label: string
	/** Only shown, not bound to anything */
	keys?: string
	run: () => unknown
}

export type EditorEngine = 'monaco' | 'codemirror'

export const engineNames: Record<EditorEngine, string> = {
	monaco: 'VS Code editor',
	codemirror: 'Lightweight editor'
}

const storageKey = 'codeEditor'
const fallbackStorageKey = 'codeEditorFallback'

/** The editor on screen. Null until we know which device this is. */
export const editorEngine = signal<EditorEngine | null>(null)
/** Set when the editor switched automatically so the user can switch back */
export const engineFallbackNotice = signal<'lag' | null>(null)

// Guards against re-switching within the session if localStorage is blocked or loading failed
let lagFallbackDisabled = false

const readStorage = (key: string): string | null => {
	try { return localStorage.getItem(key) } catch { return null }
}

const isExplicitEngine = (stored: string | null): stored is EditorEngine =>
	stored === 'monaco' || stored === 'codemirror'

/** Monaco doesn't support touch screens, so phones and tablets get CodeMirror unless asked otherwise. */
export const resolveEngine = (stored: string | null, smallOrTouch: boolean, fallback: string | null = null): EditorEngine => {
	if (isExplicitEngine(stored)) return stored
	if (fallback === 'lag' || fallback === 'lag-dismissed') return 'codemirror'
	return smallOrTouch ? 'codemirror' : 'monaco'
}

export const detectEngine = (): EditorEngine => {
	const stored = readStorage(storageKey)
	const fallback = readStorage(fallbackStorageKey)
	if (!isExplicitEngine(stored) && fallback === 'lag') engineFallbackNotice.value = 'lag'
	return resolveEngine(stored, window.matchMedia('(pointer: coarse), (max-width: 760px)').matches, fallback)
}

/** Only auto-switch away from Monaco when the user hasn't explicitly picked an editor */
export const canAutoFallback = (stored: string | null = readStorage(storageKey)): boolean =>
	!lagFallbackDisabled && !isExplicitEngine(stored)

export const chooseEngine = (engine: EditorEngine): void => {
	lagFallbackDisabled = true
	engineFallbackNotice.value = null
	try {
		localStorage.setItem(storageKey, engine)
		localStorage.removeItem(fallbackStorageKey)
	} catch {}
	editorEngine.value = engine
}

export const fallbackForLag = (): boolean => {
	if (!canAutoFallback() || editorEngine.value !== 'monaco') return false
	editorEngine.value = 'codemirror'
	engineFallbackNotice.value = 'lag'
	return true
}

/** Persist the lag fallback only after CodeMirror finishes loading so a failed load never sticks */
export const confirmLagFallback = (): void => {
	if (!canAutoFallback()) return
	if (readStorage(fallbackStorageKey) === 'lag-dismissed') return
	try { localStorage.setItem(fallbackStorageKey, 'lag') } catch {}
}

/** Roll back to Monaco when the fallback chunk fails to load and avoid retry loops this session */
export const revertLagFallback = (): void => {
	lagFallbackDisabled = true
	engineFallbackNotice.value = null
	editorEngine.value = 'monaco'
}

export const dismissFallbackNotice = (): void => {
	engineFallbackNotice.value = null
	if (!canAutoFallback()) return
	try { localStorage.setItem(fallbackStorageKey, 'lag-dismissed') } catch {}
}

export const otherEngine = (engine: EditorEngine | null): EditorEngine => engine === 'monaco' ? 'codemirror' : 'monaco'
