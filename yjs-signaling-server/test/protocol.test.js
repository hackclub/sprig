import { describe, expect, it } from 'vitest'
import { parseSignalingMessage, SignalingMessageError } from '../src/protocol.js'

describe('signaling message validation', () => {
	it('accepts valid signaling messages', () => {
		expect(parseSignalingMessage('{"type":"subscribe","topics":["room"]}')).toEqual({ type: 'subscribe', topics: ['room'] })
		expect(parseSignalingMessage('{"type":"publish","topic":"room","data":{}}')).toEqual({ type: 'publish', topic: 'room', data: {} })
		expect(parseSignalingMessage('{"type":"ping"}')).toEqual({ type: 'ping' })
	})

	it('rejects malformed JSON, schemas, and oversized messages', () => {
		for (const input of ['{', '{"type":"unknown"}', '{"type":"subscribe","topics":"room"}', '{"type":"publish","topic":""}']) {
			expect(() => parseSignalingMessage(input)).toThrow(SignalingMessageError)
		}
		expect(() => parseSignalingMessage('x'.repeat(1025), 1024)).toThrow(SignalingMessageError)
	})
})
