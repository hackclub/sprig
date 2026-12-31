import { useEffect, useRef } from 'preact/hooks'
import { canAutoFallback, fallbackForLag } from '../lib/editor/code-editor'
import { watchEditorLag } from '../lib/editor/lag-detector'
import { goToProblem } from '../lib/editor/problems'
import { monacoCodeEditor } from '../lib/monaco/adapter'
import { showProblems } from '../lib/monaco/problems'
import { connectRoom } from '../lib/monaco/room'
import { monaco } from '../lib/monaco/setup'
import { showTemplates } from '../lib/monaco/templates'
import { applyTheme } from '../lib/monaco/theme'
import { cursorInfo, openEditor, theme } from '../lib/state'
import type { EngineProps } from './code-editor'
import styles from './monaco-editor.module.css'

const { KeyCode, KeyMod } = monaco

// Narrower than this, the minimap takes room the code needs
const minMinimapWidth = 800

const options: monaco.editor.IStandaloneEditorConstructionOptions = {
	theme: 'sprig',
	ariaLabel: 'Game code',
	automaticLayout: true,
	// Lets suggestions and hovers stick out over the game
	fixedOverflowWidgets: true,
	fontFamily: '"Fira Mono", monospace',
	fontSize: 14,
	lineHeight: 21,
	tabSize: 2,
	detectIndentation: false,
	minimap: { enabled: false },
	stickyScroll: { enabled: true },
	smoothScrolling: true,
	renderLineHighlight: 'all',
	scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10, useShadows: false },
	mouseWheelZoom: true,
	renderWhitespace: 'selection',
	tabCompletion: 'on',
	linkedEditing: true,
	cursorSmoothCaretAnimation: 'on',
	cursorBlinking: 'smooth',
	bracketPairColorization: { enabled: true },
	guides: { indentation: true, bracketPairs: 'active' },
	quickSuggestions: { other: true, comments: false, strings: false },
	wordBasedSuggestions: 'off',
	snippetSuggestions: 'inline',
	suggest: { showWords: false },
	inlineSuggest: { enabled: false },
	codeLens: false,
	colorDecorators: false,
	dropIntoEditor: { enabled: false },
	pasteAs: { enabled: false },
	// Boxes around letters in comments that aren't in English
	unicodeHighlight: { ambiguousCharacters: false },
	scrollBeyondLastLine: false,
	padding: { top: 4, bottom: 4 }
}

export default function MonacoEditor(props: EngineProps) {
	const parent = useRef<HTMLDivElement>(null)
	const latest = useRef(props)
	latest.current = props

	useEffect(() => {
		const { room, initialCode, initialSelection, restoreFocus, commands } = latest.current
		applyTheme(theme.peek())
		const uri = monaco.Uri.parse('file:///game.js')
		monaco.editor.getModel(uri)?.dispose()
		const model = monaco.editor.createModel(room ? room.text.toString() : initialCode, 'javascript', uri)
		model.setEOL(monaco.editor.EndOfLineSequence.LF)
		const editor = monaco.editor.create(parent.current!, { ...options, model })
		if (initialSelection) {
			const max = model.getValueLength()
			const start = model.getPositionAt(Math.max(0, Math.min(max, initialSelection.from)))
			const end = model.getPositionAt(Math.max(0, Math.min(max, initialSelection.to)))
			editor.setSelection(monaco.Range.fromPositions(start, end))
			editor.revealPositionInCenterIfOutsideViewport(end)
			if (restoreFocus) editor.focus()
		}

		// Shows the docs next to suggestions from the start. There's no option for this.
		const suggestions = editor.getContribution('editor.contrib.suggestController') as any
		suggestions?.widget?.value._setDetailsVisible?.(true)

		const reportCursor = () => {
			const position = editor.getPosition()!
			const selections = editor.getSelections() ?? []
			cursorInfo.value = {
				line: position.lineNumber,
				column: position.column,
				selected: selections.reduce((total, selection) => total + model.getValueLengthInRange(selection), 0),
				cursors: selections.length
			}
		}
		let minimapEnabled: boolean | undefined
		const fitMinimap = () => {
			const next = editor.getLayoutInfo().width >= minMinimapWidth
			if (next === minimapEnabled) return
			minimapEnabled = next
			editor.updateOptions({ minimap: { enabled: next } })
		}
		reportCursor()
		fitMinimap()

		const templates = showTemplates(editor, model)
		const disposables = [
			templates,
			showProblems(model),
			...room ? [connectRoom(editor, model, room)] : [],
			model.onDidChangeContent(() => latest.current.onChange()),
			editor.onDidChangeCursorSelection(reportCursor),
			editor.onDidLayoutChange(fitMinimap),
			editor.addAction({
				id: 'sprig.run',
				label: 'Run game',
				keybindings: [KeyMod.Shift | KeyCode.Enter, KeyMod.CtrlCmd | KeyCode.Enter],
				keybindingContext: 'editorTextFocus',
				run: () => latest.current.onRun()
			}),
			// Instead of Monaco's own, which push the code apart to show a message
			editor.addAction({ id: 'sprig.nextProblem', label: 'Go to next problem', keybindings: [KeyCode.F8], run: () => goToProblem() }),
			editor.addAction({ id: 'sprig.previousProblem', label: 'Go to previous problem', keybindings: [KeyMod.Shift | KeyCode.F8], run: () => goToProblem(true) }),
			...commands.filter(({ label }) => label !== 'Run game').map(({ label }, i) => editor.addAction({
				id: `sprig.command${i}`,
				label,
				run: async () => { await latest.current.commands.find(command => command.label === label)?.run() }
			}))
		]
		// Monaco measures letters once, which is too early if the font is still loading
		document.fonts.load('14px "Fira Mono"').then(() => monaco.editor.remeasureFonts(), console.error)

		const stopLagWatch = canAutoFallback()
			? watchEditorLag(parent.current!, () => fallbackForLag(), () => !openEditor.peek())
			: undefined

		latest.current.onReady(monacoCodeEditor(editor, model, templates))
		return () => {
			stopLagWatch?.()
			for (const disposable of disposables) disposable.dispose()
			editor.dispose()
			model.dispose()
		}
	}, [])

	useEffect(() => applyTheme(theme.value), [theme.value])

	return <div class={styles.container} ref={parent} />
}
