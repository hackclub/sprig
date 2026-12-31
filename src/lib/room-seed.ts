import * as Y from 'yjs'

/** A stable client ID for a room, so every client seeds an empty room with the same Yjs items. */
export const roomSeedClientId = (roomId: string): number => {
	let hash = 2166136261
	for (let i = 0; i < roomId.length; i++) {
		hash ^= roomId.charCodeAt(i)
		hash = Math.imul(hash, 16777619)
	}
	return (hash >>> 0) || 1
}

/** An initial Yjs update that concurrent clients can apply without duplicating the starting code. */
export const roomSeedUpdate = (roomId: string, code: string): Uint8Array => {
	const seed = new Y.Doc()
	seed.clientID = roomSeedClientId(roomId)
	seed.getText('codemirror').insert(0, code)
	const update = Y.encodeStateAsUpdate(seed)
	seed.destroy()
	return update
}
