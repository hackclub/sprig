import { expect, test } from 'vitest'
import { canEditGame, getLoginAttemptState, isLoginCodeExpired, loginCodeTtlMs, timestampMillis } from './auth'
import type { Game, SessionInfo } from './account-types'

const game = (unprotected: boolean) => ({ ownerId: 'owner', unprotected }) as Pick<Game, 'ownerId' | 'unprotected'>
const session = (id: string, full: boolean) => ({ user: { id }, session: { full } }) as SessionInfo

test('game mutations require the owner and a full session for protected games', () => {
	expect(canEditGame(game(false), null)).toBe(false)
	expect(canEditGame(game(false), session('other', true))).toBe(false)
	expect(canEditGame(game(false), session('owner', false))).toBe(false)
	expect(canEditGame(game(false), session('owner', true))).toBe(true)
})

test('unprotected games still require their owner, including partial sessions', () => {
	expect(canEditGame(game(true), null)).toBe(false)
	expect(canEditGame(game(true), session('other', true))).toBe(false)
	expect(canEditGame(game(true), session('owner', false))).toBe(true)
	expect(canEditGame(game(true), session('owner', true))).toBe(true)
})

test('login codes expire and missing expiry is rejected', () => {
	const now = 1_000_000
	expect(isLoginCodeExpired(null, now)).toBe(true)
	expect(isLoginCodeExpired({}, now)).toBe(true)
	expect(isLoginCodeExpired({ toMillis: () => now }, now)).toBe(true)
	expect(isLoginCodeExpired({ toMillis: () => now + 1 }, now)).toBe(false)
	expect(timestampMillis({ toMillis: () => Number.NaN })).toBeNull()
	expect(timestampMillis('invalid')).toBeNull()
	expect(timestampMillis({ toMillis: () => { throw new Error('invalid') } })).toBeNull()
	expect(loginCodeTtlMs).toBe(10 * 60 * 1000)
})

test('login lockouts expire into a clean failed-attempt counter', () => {
	const now = 1_000_000
	expect(getLoginAttemptState(3, { toMillis: () => now + 1000 }, now)).toEqual({
		failedLoginAttempts: 3,
		lockoutRemainingMs: 1000,
		shouldReset: false
	})
	expect(getLoginAttemptState(3, { toMillis: () => now - 1 }, now)).toEqual({
		failedLoginAttempts: 0,
		lockoutRemainingMs: 0,
		shouldReset: true
	})
	expect(getLoginAttemptState(2, null, now)).toEqual({
		failedLoginAttempts: 2,
		lockoutRemainingMs: 0,
		shouldReset: false
	})
	expect(getLoginAttemptState(3, { toMillis: () => Number.NaN }, now).shouldReset).toBe(true)
})
