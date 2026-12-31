import type { Game, SessionInfo } from './account-types'

/** Whether this session may mutate a game. Unprotected games still have an owner. */
export const canEditGame = (game: Pick<Game, 'ownerId' | 'unprotected'>, session: SessionInfo | null): boolean =>
	!!session && session.user.id === game.ownerId && (game.unprotected || session.session.full)
