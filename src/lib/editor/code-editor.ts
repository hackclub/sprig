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

/** The editor on screen. Null until we know which device this is. */
export const editorEngine = signal<EditorEngine | null>(null)

/** Monaco doesn't support touch screens, so phones and tablets get CodeMirror unless asked otherwise. */
export const resolveEngine = (stored: string | null, smallOrTouch: boolean): EditorEngine =>
	stored === 'monaco' || stored === 'codemirror' ? stored : smallOrTouch ? 'codemirror' : 'monaco'

export const detectEngine = (): EditorEngine => {
	let stored: string | null = null
	try { stored = localStorage.getItem(storageKey) } catch {}
	return resolveEngine(stored, window.matchMedia('(pointer: coarse), (max-width: 760px)').matches)
}

export const chooseEngine = (engine: EditorEngine): void => {
	try { localStorage.setItem(storageKey, engine) } catch {}
	editorEngine.value = engine
}

export const otherEngine = (engine: EditorEngine | null): EditorEngine => engine === 'monaco' ? 'codemirror' : 'monaco'
