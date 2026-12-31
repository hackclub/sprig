import type { Signal } from '@preact/signals'
import type { Awareness } from 'y-protocols/awareness'
import { WebrtcProvider } from 'y-webrtc'
import * as Y from 'yjs'
import { roomSeedUpdate } from './room-seed'
import { isOversizedSource } from './utils/github-raw'
import { ConnectionStatus, type PersistenceState, PersistenceStateKind, type RoomParticipant, type RoomState } from './state'

/** The shared document of a room, which any code editor can be connected to */
export interface Room {
	text: Y.Text
	awareness: Awareness
	undoManager: Y.UndoManager
	leave(): void
}

interface RoomOptions {
	roomState: Signal<RoomState>
	persistenceState: Signal<PersistenceState>
	initialCode: string
	/** Called once, when the first change arrives in a room you own */
	onFirstUpdate: () => void
}

// How long to wait for someone else in the room to send the code before using our own
const initialSyncTime = 1500

const readParticipants = (awareness: Awareness): RoomParticipant[] =>
	// Whatever has no user is the server that saves the game, not a person
	[...awareness.getStates().values()].flatMap(({ user }) => user ? [{ userEmail: user.name, isHost: user.host }] : [])

const isOwner = (state: PersistenceState): boolean =>
	state.kind === PersistenceStateKind.PERSISTED && state.game !== 'LOADING' && state.session?.user.id === state.game.ownerId

export const joinRoom = async ({ roomState, persistenceState, initialCode, onFirstUpdate }: RoomOptions): Promise<Room> => {
	roomState.value = { ...roomState.value, connectionStatus: ConnectionStatus.CONNECTING }
	const doc = new Y.Doc()
	const provider = new WebrtcProvider(roomState.value.roomId, doc, {
		signaling: [import.meta.env.PUBLIC_SIGNALING_SERVER_HOST as string]
	})
	const { awareness } = provider
	// The server that saves rooms reads this same name, so it can't change with the editor
	const text = doc.getText('codemirror')
	const undoManager = new Y.UndoManager(text)

	const state = persistenceState.peek()
	awareness.setLocalStateField('user', { name: state.session?.user.email ?? 'Anonymous', host: isOwner(state) })

	awareness.on('change', () => {
		for (const { saved } of awareness.getStates().values()) {
			const cloudSaveState = saved === 'saved' ? 'SAVED' : saved === 'error' ? 'ERROR' : null
			const current = persistenceState.peek()
			if (!cloudSaveState || (current.kind !== PersistenceStateKind.PERSISTED && current.kind !== PersistenceStateKind.COLLAB) || current.game === 'LOADING') continue
			persistenceState.value = { ...current, cloudSaveState }
		}
	})
	awareness.on('update', () => {
		roomState.value = { ...roomState.value, participants: readParticipants(awareness) }
	})
	doc.once('update', () => {
		if (isOwner(persistenceState.peek())) onFirstUpdate()
	})

	await new Promise(resolve => setTimeout(resolve, initialSyncTime))
	// Editors count a line break as one character, so positions would be off with Windows ones
	if (text.length === 0) Y.applyUpdate(doc, await roomSeedUpdate(roomState.value.roomId, initialCode.replaceAll('\r\n', '\n')))
	const code = text.toString()
	if (isOversizedSource(code)) {
		// A synced room document is remote-controlled data; refuse oversized docs before editors parse them.
		provider.destroy()
		doc.destroy()
		roomState.value = { ...roomState.value, connectionStatus: ConnectionStatus.DISCONNECTED }
		throw new Error('Room document is too large')
	}
	doc.transact(() => {
		for (let i = code.lastIndexOf('\r'); i !== -1; i = i === 0 ? -1 : code.lastIndexOf('\r', i - 1)) text.delete(i, 1)
	})
	undoManager.clear() // Otherwise undo can remove the initial code
	roomState.value = { ...roomState.value, connectionStatus: ConnectionStatus.CONNECTED }

	return {
		text,
		awareness,
		undoManager,
		leave() {
			provider.destroy()
			doc.destroy()
		}
	}
}
