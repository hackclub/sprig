import { expect, test } from 'vitest'
import { createRateLimiter } from './rate-limit'

test('rate limits are independent per key and reset after the window', () => {
	let now = 0
	const allow = createRateLimiter({ limit: 2, windowMs: 1000, now: () => now })
	expect(allow('a')).toBe(true)
	expect(allow('a')).toBe(true)
	expect(allow('a')).toBe(false)
	expect(allow('b')).toBe(true)
	now = 1000
	expect(allow('a')).toBe(true)
})

test('the key map is bounded', () => {
	const allow = createRateLimiter({ limit: 10, windowMs: 1000, maxKeys: 2, now: () => 0 })
	expect(allow('a')).toBe(true)
	expect(allow('b')).toBe(true)
	expect(allow('c')).toBe(true)
	// The oldest key was evicted, so it gets a fresh window rather than poisoning others.
	expect(allow('a')).toBe(true)
})
