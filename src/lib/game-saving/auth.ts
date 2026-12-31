import type { Game, SessionInfo } from './account-types'

/** Whether this session may mutate a game. Unprotected games still have an owner. */
export const canEditGame = (game: Pick<Game, 'ownerId' | 'unprotected'>, session: SessionInfo | null): boolean =>
	!!session && session.user.id === game.ownerId && (game.unprotected || session.session.full)

export const loginCodeTtlMs = 10 * 60 * 1000

export const timestampMillis = (value: unknown): number | null => {
	if (!value || typeof value !== 'object' || !('toMillis' in value) || typeof value.toMillis !== 'function') return null
	try {
		const millis = value.toMillis()
		return Number.isFinite(millis) ? millis : null
	} catch {
		return null
	}
}

export const getLoginAttemptState = (failedAttempts: unknown, lockoutUntil: unknown, now: number) => {
	const storedAttempts = typeof failedAttempts === 'number' && Number.isFinite(failedAttempts) && failedAttempts >= 0
		? Math.floor(failedAttempts)
		: 0
	const lockoutMillis = timestampMillis(lockoutUntil)
	const hasLockout = lockoutUntil !== null && lockoutUntil !== undefined
	const locked = lockoutMillis !== null && lockoutMillis > now
	return {
		failedLoginAttempts: hasLockout && !locked ? 0 : storedAttempts,
		lockoutRemainingMs: locked ? lockoutMillis - now : 0,
		shouldReset: hasLockout && !locked
	}
}

export const isLoginCodeExpired = (expiresAt: unknown, now: number): boolean => {
	const expires = timestampMillis(expiresAt)
	return expires === null || expires <= now
}
