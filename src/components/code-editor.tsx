import type { Signal } from '@preact/signals'
import type { ComponentType } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { type CodeEditor, detectEngine, type EditorEngine, editorEngine, type PageCommand } from '../lib/editor/code-editor'
import type { Room } from '../lib/room'
import { codeEditor, isNewSaveStrat, openEditor, type PersistenceState, problems, type RoomState } from '../lib/state'
import { startSavingGame } from './big-interactive-pages/editor'
import styles from './code-editor.module.css'

export interface EngineProps {
	initialCode: string
	/** Set when other people are editing the same code */
	room: Room | undefined
	commands: PageCommand[]
	onChange: () => void
	onRun: () => void
	onReady: (editor: CodeEditor) => void
}

interface CodeEditorProps {
	class?: string | undefined
	persistenceState: Signal<PersistenceState>
	roomState: Signal<RoomState> | undefined
	initialCode: string
	commands: PageCommand[]
	onChange: () => void
	onRun: () => void
	onReady: (editor: CodeEditor) => void
}

const loadEngine = async (engine: EditorEngine): Promise<ComponentType<EngineProps>> => {
	// Never happens, but leaves both editors (Monaco is 25 MB) out of the server build
	if (import.meta.env.SSR) throw new Error('Code editors only work in a browser')
	return engine === 'monaco'
		? (await import('./monaco-editor')).default
		: (await import('./codemirror')).default
}

/** Joins the room if there is one. Undefined while joining, null when editing alone. */
const useRoom = ({ roomState, persistenceState, initialCode }: CodeEditorProps) => {
	const [room, setRoom] = useState<Room | null | undefined>(roomState ? undefined : null)
	useEffect(() => {
		isNewSaveStrat.value = !!roomState
		if (!roomState) return undefined
		let left = false
		let joined: Room | undefined
		import('../lib/room')
			.then(({ joinRoom }) => joinRoom({
				roomState,
				persistenceState,
				initialCode,
				onFirstUpdate: () => startSavingGame(persistenceState, roomState)
			}))
			.then(room => {
				if (left) return room.leave()
				joined = room
				setRoom(room)
			})
			.catch(error => {
				console.error(error)
				window.location.reload()
			})
		return () => {
			left = true
			joined?.leave()
		}
	}, [])
	return room
}

export default function CodeEditorPane(props: CodeEditorProps) {
	const room = useRoom(props)
	const [loaded, setLoaded] = useState<{ engine: EditorEngine, Engine: ComponentType<EngineProps> }>()
	const [failed, setFailed] = useState(false)
	const [ready, setReady] = useState(false)
	const code = useRef(props.initialCode)
	const engine = editorEngine.value

	useEffect(() => { editorEngine.value ??= detectEngine() }, [])
	useEffect(() => {
		if (!engine) return undefined
		let cancelled = false
		loadEngine(engine).then(Engine => {
			if (cancelled) return
			// Switching editors carries over whatever is in the current one
			code.current = codeEditor.peek()?.getCode() ?? code.current
			openEditor.value = null
			codeEditor.value = null
			problems.value = []
			setReady(false)
			setLoaded({ engine, Engine })
		}).catch(error => {
			if (cancelled) return
			console.error(error)
			// CodeMirror is much smaller, so it may well load when Monaco didn't
			if (engine === 'monaco') editorEngine.value = 'codemirror'
			else if (!codeEditor.peek()) setFailed(true)
		})
		return () => { cancelled = true }
	}, [engine])

	return (
		<div class={`${styles.container} ${props.class ?? ''}`}>
			{loaded && room !== undefined && (
				<loaded.Engine
					key={loaded.engine}
					initialCode={code.current}
					room={room ?? undefined}
					commands={props.commands}
					onChange={props.onChange}
					onRun={props.onRun}
					onReady={editor => {
						setReady(true)
						props.onReady(editor)
					}}
				/>
			)}
			{!failed && (
				<div
					class={`${styles.loading} ${ready ? styles.loaded : ''}`}
					aria-label='Loading the code editor'
					aria-hidden={ready}
				>
					<div class={styles.skeletonLines} aria-hidden='true'>
						{[62, 48, 76, 35, 58, 84, 42, 68, 52, 74, 30, 60].map((width, i) => (
							<div key={i} class={styles.skeletonRow}>
								<span class={styles.skeletonGutter} />
								<span class={styles.skeletonBar} style={{ width: `${width}%` }} />
							</div>
						))}
					</div>
					{room !== null && (
						<div class={styles.joining}>Joining the room...</div>
					)}
				</div>
			)}
			{failed && (
				<div class={styles.failed} role='alert'>
					The code editor didn't load. Check your internet connection and try again.
					<button type='button' onClick={() => window.location.reload()}>Try again</button>
				</div>
			)}
		</div>
	)
}
