import * as Y from 'yjs'

/**
 * A stable client ID for a room and seed, so identical seeds share Yjs items without
 * colliding with different ones. This is a deduplication key for initial content, not an
 * authentication token; the room ID is already the room's access identifier.
 */
export const roomSeedClientId = async (roomId: string, code: string): Promise<number> => {
	const material = new TextEncoder().encode(`${roomId}\0${code}`)
	const digest = await crypto.subtle.digest('SHA-256', material)
	const view = new DataView(digest)
	const high = view.getUint32(0) & 0x1fffff
	const low = view.getUint32(4)
	return high * 0x100000000 + low || 1
}

/** An initial Yjs update that concurrent clients with the same code can apply without duplicating it. */
export const roomSeedUpdate = async (roomId: string, code: string): Promise<Uint8Array> => {
	const seed = new Y.Doc()
	seed.clientID = await roomSeedClientId(roomId, code)
	seed.getText('codemirror').insert(0, code)
	const update = Y.encodeStateAsUpdate(seed)
	seed.destroy()
	return update
}
