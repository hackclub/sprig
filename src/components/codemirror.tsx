import { createEditorState } from '../lib/codemirror/init'
import { setRuntimeErrors } from '../lib/codemirror/lint'
import { themeCompartment, themeExtension } from '../lib/codemirror/theme'
import { useEffect, useRef, useState } from 'preact/hooks'
import type { Extension } from '@codemirror/state'
import styles from './codemirror.module.css'
import { EditorView } from '@codemirror/view'
import { theme, errorLog, type PersistenceState, isNewSaveStrat, type RoomState, type RoomParticipant, ConnectionStatus } from '../lib/state'
import { type Signal, useSignal, useSignalEffect } from '@preact/signals'
import type { Awareness } from 'y-protocols/awareness'
import { WebrtcProvider } from 'y-webrtc'
import * as Y from 'yjs'
import { startSavingGame } from './big-interactive-pages/editor'
import { yCollab } from 'y-codemirror.next'
import { PersistenceStateKind } from '../lib/state'

interface CodeMirrorProps {
	class?: string | undefined
	persistenceState: Signal<PersistenceState> | undefined
	roomState: Signal<RoomState> | undefined
	initialCode?: string
	onCodeChange?: () => void
	onRunShortcut?: () => void
	onEditorView?: (editor: EditorView) => void
}

export default function CodeMirror(props: CodeMirrorProps) {
	const parent = useRef<HTMLDivElement>(null)
	const [editorRef, setEditorRef] = useState<EditorView>();
	const yCollabSignal = useSignal<Extension | undefined>(undefined);
	const yProviderAwarenessSignal = useSignal<Awareness | undefined>(undefined);
	let yDoc: Y.Doc
	let provider: WebrtcProvider

	const waitInitialUpdate = function (initialUpdate: boolean) {
		return new Promise<void>((resolve) => {
			let timer: NodeJS.Timeout;
			const checkUpdated = () => {
				if (initialUpdate === false) {
					clearTimeout(timer);
					resolve();
				} else {
					setTimeout(checkUpdated, 500);
				}
			};
			timer = setTimeout(() => {
				clearTimeout(timer);
				resolve();
			}, 1500);

			checkUpdated();
		});
	};

	useEffect(() => {
		isNewSaveStrat.value = props.roomState ? true : false; // If a roomState was passed, move to new save strat
	}, [])

	// Alert the parent to code changes (not reactive)
	const onCodeChangeRef = useRef(props.onCodeChange)
	useEffect(() => { onCodeChangeRef.current = props.onCodeChange }, [props.onCodeChange])

	// Run button
	const onRunShortcutRef = useRef(props.onRunShortcut)
	useEffect(() => { onRunShortcutRef.current = props.onRunShortcut }, [props.onRunShortcut])

	useSignalEffect(() => {
		if(!isNewSaveStrat.value) return
		if(yProviderAwarenessSignal.value === undefined) return;
		yProviderAwarenessSignal.value.on("change", () => {
			yProviderAwarenessSignal.value?.getStates().forEach((state) => {
				try{
					if(props.persistenceState === undefined) throw new Error("Persistence state is undefined");
					if(state.saved == "saved"){
						let persistenceState = props.persistenceState.peek();
						if((persistenceState.kind === PersistenceStateKind.PERSISTED || persistenceState.kind === PersistenceStateKind.COLLAB) && persistenceState.game !== "LOADING"){
							props.persistenceState.value = {...persistenceState, cloudSaveState: "SAVED"};
						}
					} else if(state.saved == "error"){
						let persistenceState = props.persistenceState.peek();
						if((persistenceState.kind === PersistenceStateKind.PERSISTED || persistenceState.kind === PersistenceStateKind.COLLAB) && persistenceState.game !== "LOADING"){
							props.persistenceState.value = {...persistenceState, cloudSaveState: "ERROR"};
						}
					}
				} catch(e){
					// DO something
				}	
			});
		});
	});
	useEffect(() => {
		if (!parent.current) throw new Error('Oh golly! The editor parent ref is null')
		if(!isNewSaveStrat.value){
			const editor = new EditorView({
				state: createEditorState(props.initialCode ?? '', () => onCodeChangeRef.current?.(), () => onRunShortcutRef.current?.()),
				parent: parent.current,
			})
			setEditorRef(editor);
			props.onEditorView?.(editor)
			return () => editor.destroy()
		}
		if(!props.roomState) return undefined
		if(!props.persistenceState) return undefined
		try{
			if(yDoc !== undefined){
				yDoc.destroy();
			}
			if(provider !== undefined){
				provider.destroy();
			}
			props.roomState.value = { ...props.roomState.value, connectionStatus: ConnectionStatus.CONNECTING };
			yDoc = new Y.Doc();
			let persistenceState = props.persistenceState.peek();
			provider = new WebrtcProvider(props.roomState.value.roomId, yDoc, {
				signaling: [
					import.meta.env.PUBLIC_SIGNALING_SERVER_HOST as string,
				],
				// password: ((persistenceState.kind === PersistenceStateKind.PERSISTED && persistenceState.game !== "LOADING" && persistenceState.game.password) ? persistenceState.game.password : "")
			});
			//get yjs document from provider
			let ytext = yDoc.getText("codemirror");
			const yUndoManager = new Y.UndoManager(ytext);

			yProviderAwarenessSignal.value = provider.awareness
			const isHost = ((persistenceState.kind == PersistenceStateKind.PERSISTED && persistenceState.game != "LOADING") && persistenceState.session?.user.id === persistenceState.game.ownerId)
			provider.awareness.setLocalStateField("user", {
				name:
					props.persistenceState.peek().session?.user.email ??
					"Anonymous",
				host: isHost
			});
			let yCollabExtension = yCollab(ytext, provider.awareness, {
				undoManager: yUndoManager,
			});
			yCollabSignal.value = yCollabExtension;

			//get the initial code from the yjs document
			// Wait for document state to be received from provider
			let initialUpdate = true;
			
			waitInitialUpdate(initialUpdate).then(() => {
				if (ytext.toString() === "") {
					ytext.insert(0, props.initialCode ?? "");
				}
				yUndoManager.clear() // Otherwise undo can remove the initial code
				if (!parent.current)
					throw new Error("Oh golly! The editor parent ref is null");
				const editor = new EditorView({
					state: createEditorState(ytext.toString(), () => onCodeChangeRef.current?.(), () => onRunShortcutRef.current?.(), yCollabSignal.peek() as Extension),
					parent: parent.current,
				})
				setEditorRef(editor);
				props.onEditorView?.(editor)
				if(props.roomState)
					props.roomState.value = { ...props.roomState?.value, connectionStatus: ConnectionStatus.CONNECTED };
		});
			// On each update of the awareness(aka whenever a new participant joins/leaves via the awareness state), update the list of participants
			provider.awareness.on("update", () => {
				let participants: RoomParticipant[] = [];
				provider.awareness.getStates().forEach((state) => {
					try{
						participants.push({
							userEmail: state.user.name,
							isHost: state.user.host
						})
					} catch(e){
						return // This means that the participant doesn't have an email, which means it's the saving instance so we don't want it to 
						// be in the list of participants
					}
				});
				if(props.roomState)
					props.roomState.value.participants = participants;
			})
			yDoc.on("update", () => {
				if(!props.persistenceState) return;
				if (!initialUpdate) return;
				let participants: RoomParticipant[] = [];
				provider.awareness.getStates().forEach((state) => {
					try{
						participants.push({
							userEmail: state.user.name,
							isHost: state.user.host
						})
					} catch(e){
						return
					}
				});
				if(props.roomState)
					props.roomState.value.participants = participants;
				let persistenceState = props.persistenceState.peek();
				if(persistenceState.kind === PersistenceStateKind.PERSISTED && persistenceState.game !== "LOADING"){
					if(persistenceState.game.ownerId === persistenceState.session?.user.id){
						startSavingGame(props.persistenceState, props.roomState);
					}
				}
				ytext = yDoc.getText("codemirror");
				initialUpdate = false;
			});
		} catch(e){
			window.location.reload();
		}
		return undefined
	}, [])

	useEffect(() => {
		editorRef?.dispatch({ effects: themeCompartment.reconfigure(themeExtension(theme.value)) })
	}, [theme.value, editorRef]);

	useEffect(() => {
		if (!editorRef) return undefined
		return errorLog.subscribe(value => editorRef.dispatch({ effects: setRuntimeErrors.of(value) }))
	}, [editorRef]);

	return (
		<div
			class={`${styles.container} ${
				editorRef === undefined
					? styles.containerSkeleton
					: ""
			} ${props.class ?? ""}`}
			ref={parent}
		/>
	)
}
