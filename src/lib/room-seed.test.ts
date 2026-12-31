import { expect, test } from 'vitest'
import * as Y from 'yjs'
import { roomSeedUpdate } from './room-seed'

test('concurrent clients seed the same code without duplicating it', async () => {
	const roomId = 'room-123'
	const code = 'run();\n'
	const first = new Y.Doc()
	const second = new Y.Doc()
	Y.applyUpdate(first, await roomSeedUpdate(roomId, code))
	Y.applyUpdate(second, await roomSeedUpdate(roomId, code))
	Y.applyUpdate(first, Y.encodeStateAsUpdate(second))
	Y.applyUpdate(second, Y.encodeStateAsUpdate(first))
	expect(first.getText('codemirror').toString()).toBe(code)
	expect(second.getText('codemirror').toString()).toBe(code)
})

test('different seed code converges instead of colliding on the same client ID', async () => {
	const roomId = 'room-123'
	const first = new Y.Doc()
	const second = new Y.Doc()
	Y.applyUpdate(first, await roomSeedUpdate(roomId, 'const a = 1\n'))
	Y.applyUpdate(second, await roomSeedUpdate(roomId, 'const b = 2\n'))
	Y.applyUpdate(first, Y.encodeStateAsUpdate(second))
	Y.applyUpdate(second, Y.encodeStateAsUpdate(first))
	expect(first.getText('codemirror').toString()).toBe(second.getText('codemirror').toString())
	expect(first.getText('codemirror').toString()).toContain('const a = 1')
	expect(first.getText('codemirror').toString()).toContain('const b = 2')
})
