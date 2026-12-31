import * as Y from 'yjs'

/** A stable client ID for a room and seed, so identical seeds share Yjs items without colliding with different ones. */
export const roomSeedClientId = (roomId: string, code: string): number => {
	const material = `${roomId}\0${code}`
	let hash = 2166136261
	for (let i = 0; i < material.length; i++) {
		hash ^= material.charCodeAt(i)
		hash = Math.imul(hash, 16777619)
	}
	return (hash >>> 0) || 1
}

/** An initial Yjs update that concurrent clients with the same code can apply without duplicating it. */
export const roomSeedUpdate = (roomId: string, code: string): Uint8Array => {
	const seed = new Y.Doc()
	seed.clientID = roomSeedClientId(roomId, code)
	seed.getText('codemirror').insert(0, code)
	const update = Y.encodeStateAsUpdate(seed)
	seed.destroy()
	return update
}
