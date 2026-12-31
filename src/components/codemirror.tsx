import { EditorView } from '@codemirror/view'
import { useEffect, useRef, useState } from 'preact/hooks'
import { yCollab } from 'y-codemirror.next'
import { codeMirrorEditor } from '../lib/codemirror/adapter'
import { createEditorState } from '../lib/codemirror/init'
import { setRuntimeErrors } from '../lib/codemirror/lint'
import { themeCompartment, themeExtension } from '../lib/codemirror/theme'
import { errorLog, theme } from '../lib/state'
import type { EngineProps } from './code-editor'
import styles from './codemirror.module.css'
import CommandPalette from './popups-etc/command-palette'

export default function CodeMirror(props: EngineProps) {
	const parent = useRef<HTMLDivElement>(null)
	const [view, setView] = useState<EditorView>()
	const latest = useRef(props)
	latest.current = props

	useEffect(() => {
		const { room, initialCode, initialSelection, restoreFocus } = latest.current
		const editor = new EditorView({
			state: createEditorState(
				room ? room.text.toString() : initialCode,
				() => latest.current.onChange(),
				() => latest.current.onRun(),
				room && yCollab(room.text, room.awareness, { undoManager: room.undoManager })
			),
			parent: parent.current!
		})
		if (initialSelection) {
			const max = editor.state.doc.length
			const anchor = Math.max(0, Math.min(max, initialSelection.from))
			const head = Math.max(0, Math.min(max, initialSelection.to))
			editor.dispatch({
				selection: { anchor, head },
				effects: EditorView.scrollIntoView(head, { y: 'center' })
			})
			if (restoreFocus) editor.focus()
		}
		setView(editor)
		latest.current.onReady(codeMirrorEditor(editor))
		return () => editor.destroy()
	}, [])

	useEffect(() => {
		view?.dispatch({ effects: themeCompartment.reconfigure(themeExtension(theme.value)) })
	}, [theme.value, view])

	useEffect(() => {
		if (!view) return undefined
		return errorLog.subscribe(value => view.dispatch({ effects: setRuntimeErrors.of(value) }))
	}, [view])

	return (
		<>
			<div class={styles.container} ref={parent} />
			{view && <CommandPalette view={view} commands={props.commands} />}
		</>
	)
}
