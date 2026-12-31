import { expect, test } from 'vitest'
import { canEditGame } from './auth'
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
