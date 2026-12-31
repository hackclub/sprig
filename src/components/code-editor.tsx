import type { Signal } from '@preact/signals'
import type { ComponentType } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { IoClose } from 'react-icons/io5'
import {
	chooseEngine,
	type CodeEditor,
	confirmLagFallback,
	detectEngine,
	dismissFallbackNotice,
	type EditorEngine,
	editorEngine,
	engineFallbackNotice,
	type FromTo,
	type PageCommand,
	revertLagFallback
} from '../lib/editor/code-editor'
import type { Room } from '../lib/room'
import { codeEditor, isNewSaveStrat, openEditor, type PersistenceState, problems, type RoomState } from '../lib/state'
import { startSavingGame } from './big-interactive-pages/editor'
import { maxSprigSourceBytes } from '../lib/utils/github-raw'
import styles from './code-editor.module.css'

export interface EngineProps {
	initialCode: string
	initialSelection?: FromTo | undefined
	restoreFocus?: boolean | undefined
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
const useRoom = ({ roomState, persistenceState, initialCode }: CodeEditorProps, disabled: boolean) => {
	const [room, setRoom] = useState<Room | null | undefined>(roomState ? undefined : null)
	useEffect(() => {
		if (disabled) {
			isNewSaveStrat.value = false
			setRoom(null)
			return undefined
		}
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
	}, [disabled])
	return room
}

export default function CodeEditorPane(props: CodeEditorProps) {
	const code = useRef(props.initialCode)
	const [liveSourceTooLarge, setLiveSourceTooLarge] = useState(false)
	const sourceTooLarge = new TextEncoder().encode(props.initialCode).byteLength > maxSprigSourceBytes || liveSourceTooLarge
	const updateSource = (next: string): boolean => {
		code.current = next
		const tooLarge = new TextEncoder().encode(next).byteLength > maxSprigSourceBytes
		setLiveSourceTooLarge(tooLarge)
		return tooLarge
	}
	const room = useRoom(props, sourceTooLarge)
	const [loaded, setLoaded] = useState<{ engine: EditorEngine, Engine: ComponentType<EngineProps> }>()
	const [failed, setFailed] = useState(false)
	const [ready, setReady] = useState(false)
	const container = useRef<HTMLDivElement>(null)
	const selection = useRef<FromTo | undefined>(undefined)
	const restoreFocus = useRef(false)
	const loadedEngine = useRef<EditorEngine | null>(null)
	const engine = editorEngine.value
	const fallbackNotice = engineFallbackNotice.value

	useEffect(() => { editorEngine.value ??= detectEngine() }, [])
	useEffect(() => {
		if (sourceTooLarge) {
			codeEditor.value = null
			openEditor.value = null
			problems.value = []
			setLoaded(undefined)
			setReady(false)
			setFailed(true)
			return undefined
		}
		if (!engine) return undefined
		// Already showing this engine (e.g. switching back before the other chunk loaded)
		if (loadedEngine.current === engine && codeEditor.peek()) return undefined
		let cancelled = false
		loadEngine(engine).then(Engine => {
			if (cancelled) return
			// Switching editors carries over whatever is in the current one
			const current = codeEditor.peek()
			if (current) {
				updateSource(current.getCode())
				selection.current = current.getSelection()
				restoreFocus.current = !!container.current?.contains(document.activeElement)
			}
			openEditor.value = null
			codeEditor.value = null
			problems.value = []
			loadedEngine.current = engine
			setReady(false)
			setLoaded({ engine, Engine })
			if (engine === 'codemirror' && engineFallbackNotice.peek() === 'lag') confirmLagFallback()
		}).catch(error => {
			if (cancelled) return
			console.error(error)
			if (engine === 'codemirror' && loadedEngine.current === 'monaco' && codeEditor.peek()) {
				// Stay on the working Monaco instance instead of leaving mismatched UI state
				revertLagFallback()
				return
			}
			// CodeMirror is much smaller, so it may well load when Monaco didn't
			if (engine === 'monaco') editorEngine.value = 'codemirror'
			else if (!codeEditor.peek()) setFailed(true)
		})
		return () => { cancelled = true }
	}, [engine, sourceTooLarge])

	const handleChange = () => {
		const next = codeEditor.peek()?.getCode() ?? code.current
		if (updateSource(next)) {
			codeEditor.value = null
			return
		}
		props.onChange()
	}
	const handleReady = (editor: CodeEditor) => {
		if (updateSource(editor.getCode())) {
			codeEditor.value = null
			return
		}
		setReady(true)
		props.onReady(editor)
	}

	const unavailable = failed || sourceTooLarge
	return (
		<div ref={container} class={`${styles.container} ${props.class ?? ''}`}>
			{loaded && room !== undefined && !sourceTooLarge && (
				<loaded.Engine
					key={loaded.engine}
					initialCode={code.current}
					initialSelection={selection.current}
					restoreFocus={restoreFocus.current}
					room={room ?? undefined}
					commands={props.commands}
					onChange={handleChange}
					onRun={props.onRun}
					onReady={handleReady}
				/>
			)}
			{fallbackNotice === 'lag' && ready && loaded?.engine === 'codemirror' && (
				<div class={styles.notice} role='status' aria-live='polite'>
					<span>Switched to the lightweight editor because the VS Code editor was lagging.</span>
					<div class={styles.noticeActions}>
						<button type='button' class={styles.noticeAction} onClick={() => chooseEngine('monaco')}>
							Switch back
						</button>
						<button
							type='button'
							class={styles.noticeClose}
							aria-label='Dismiss'
							onClick={dismissFallbackNotice}
						>
							<IoClose />
						</button>
					</div>
				</div>
			)}
			{!unavailable && (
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
			{unavailable && (
				<div class={styles.failed} role='alert'>
					{sourceTooLarge ? 'This game is too large to edit (maximum 2 MB).' : "The code editor didn't load. Check your internet connection and try again."}
					{!sourceTooLarge && <button type='button' onClick={() => window.location.reload()}>Try again</button>}
				</div>
			)}
		</div>
	)
}
