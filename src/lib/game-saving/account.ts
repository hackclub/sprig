import type { AstroCookies } from 'astro'
import admin from 'firebase-admin'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import type { WhereFilterOp } from 'firebase-admin/firestore'
import { customAlphabet } from 'nanoid'
import { lazy } from '../utils/lazy'
import { generateGameName } from '../words'
import metrics from '../../../metrics'
import { sha256Hash } from "../../lib/utils/hash";
import { loginCodeTtlMs } from './auth';

export type { User, Session, Game, LoginCode, Snapshot, SnapshotData, SessionInfo, RoomParticipant } from './account-types'
import type { User, Game, Snapshot, SessionInfo } from './account-types'

const numberid = customAlphabet('0123456789')

const whitelistedBetaCollabAndSavingStratEmails = ["development@hackclub.com", "cosmin@hackclub.com", "graham@hackclub.com"]

const app = lazy(() => {
	if (admin.apps.length === 0) {
		return initializeApp({
			credential: admin.credential.cert(JSON.parse(Buffer.from(process.env.FIREBASE_CREDENTIAL, 'base64').toString()))
		})
	} else {
		return admin.apps[0]!
	}
})
export const firestore = lazy(() => {
	const firestore = getFirestore(app)
	try {
		firestore.settings({ preferRest: true })
	} catch (error) {
		// Catch cursed "Firestore has already been initialized" error
		// console.error(error)
	}
	return firestore
})

const timedOperation = async (metricKey: string, callback: Function) => {
	const startTime = new Date().getTime();
	const result = await callback();
	const endTime = (new Date().getTime()) - startTime;

	metrics.timing(metricKey, endTime);
	return result;
}

export const deleteDocument = async (path: string, documentId: string): Promise<void> => {
	const metricKey = "database.delete";
	try {
		await timedOperation(metricKey, async () => await firestore.collection(path).doc(documentId).delete());

		metrics.increment(`${metricKey}.success`, 1);
	} catch (error) {
		console.error(`Failed to delete ${documentId}: `, error);
		metrics.increment(`${metricKey}.error`, 1);
	}
}

export const addDocument = async (path: string, fields: any): Promise<admin.firestore.DocumentReference<admin.firestore.DocumentData>> => {
	const metricKey = "database.add";
	try {
		const data = await timedOperation(metricKey, async () => await firestore.collection(path).add(fields));

		metrics.increment(`${metricKey}.success`, 1);
		return data;
	} catch (error) {
		console.error(`Failed to add document into ${path}: `, error);
		metrics.increment(`${metricKey}.error`, 1);
	}
	return {} as any;
}

export const getDocument = async (path: string, documentId: string): Promise<admin.firestore.DocumentSnapshot<admin.firestore.DocumentData>> => {
	const metricKey = "database.get";
	try {
		const data = await timedOperation(metricKey, async () => await firestore.collection(path).doc(documentId).get());

		metrics.increment(`${metricKey}.success`, 1);
		return data;
	} catch (error) {
		console.error(`Failed to get document ${documentId}: `, error);
		metrics.increment(`${metricKey}.error`, 1);
	}
	return {} as any;
}

export const updateDocument = async (path: string, documentId: string, fields: any): Promise<void> => {
	const metricKey = "database.update";
	try {
		await timedOperation(metricKey, async () => await firestore.collection(path).doc(documentId).update(fields));

		metrics.increment(`${metricKey}.success`, 1);
	} catch (error) {
		console.error(`Failed to update ${documentId}: `, error);
		metrics.increment(`${metricKey}.error`, 1);
	}
}

export const setDocument = async (path: string, documentId: string, fields: any): Promise<void> => {
	const metricKey = "database.set";
	try {
		await timedOperation(metricKey, async () => await firestore.collection(path).doc(documentId).set(fields));

		metrics.increment(`${metricKey}.success`, 1);
	} catch (error) {
		console.error(`Failed to set document ${documentId}: `, error);
		metrics.increment(`${metricKey}.error`, 1);
	}
}

type WhereQuery = [string | FieldPath, WhereFilterOp, string];
type WhereParam = string | WhereQuery;
export const findDocument = async (path: string, where: WhereParam[] | [WhereParam, WhereFilterOp, WhereParam], limit: number = 1): Promise<any> => {
	const metricKey = "database.find";
	try {
		let collection: any = firestore.collection(path);
		if (typeof where[0] === 'object') {
			for (let condition of where) {
				collection = collection.where(condition[0], condition[1], condition[2]);
			}
		} else {
			collection = collection.where(where[0], where[1], where[2]);
		}

		const data = await timedOperation(metricKey, async () => await collection.limit(limit).get());

		metrics.increment(`${metricKey}.success`, 1);
		return data;
	} catch (error) {
		console.error(`Failed to find: `, error);
		metrics.increment(`${metricKey}.error`, 1);
		return {};
	}
}

/**
 * Fields that must never leave the server: OAuth tokens and GitHub identity live in
 * HttpOnly cookies / server-only modules, and session IDs are bearer credentials.
 * Pages pass SessionInfo into hydrated client components, so strip them here.
 */
const sensitiveUserFields = new Set(['githubAccessToken', 'githubId', 'githubUsername'])

const sanitizeUser = (user: User): User =>
	Object.fromEntries(Object.entries(user).filter(([key]) => !sensitiveUserFields.has(key))) as User

const sanitizeSession = (session: Session): Session => ({ ...session, id: '' })

export const getSession = async (cookies: AstroCookies): Promise<SessionInfo | null> => {
	if (!cookies.has('sprigSession')) return null
	const _session = await getDocument('sessions', cookies.get('sprigSession')?.value!);
	if (!_session.exists) return null
	const session = sanitizeSession({ id: _session.id, ..._session.data() } as Session)

	const _user = await getDocument('users', session.userId);
	if (!_user.exists) {
		console.warn('Session with invalid user')
		await _session.ref.delete()
		return null
	}
	const user = sanitizeUser({ id: _user.id, ..._user.data() } as User)

	return { session, user };
}

export const getFullSession = async (cookies: AstroCookies): Promise<SessionInfo | null> => {
	const session = await getSession(cookies)
	return session?.session.full ? session : null
}

export const makeOrUpdateSession = async (cookies: AstroCookies, userId: string, authLevel: 'email' | 'code'): Promise<SessionInfo> => {
	const curSessionId = cookies.get('sprigSession')?.value
	const _curSession = curSessionId
		? await getDocument('sessions', curSessionId)
		: null
	if (_curSession && _curSession.exists && _curSession.data()!.userId === userId) {
		const full = authLevel === 'code'
		if (_curSession.data()!.full !== full) {
			// Privilege changes must not keep the old bearer session ID alive.
			await _curSession.ref.delete()
			const data = { createdAt: Timestamp.now(), userId, full }
			const _session = await addDocument('sessions', data);
			cookies.set('sprigSession', _session.id, {
				path: '/',
				maxAge: 60 * 60 * 24 * 365,
				httpOnly: true,
				sameSite: 'lax',
				secure: true,
			})
			return {
				session: sanitizeSession({ id: _session.id, ...data } as Session),
				user: sanitizeUser((await getUser(userId))!)
			}
		}
		return {
			session: sanitizeSession({ id: _curSession.id, ..._curSession.data() } as Session),
			user: sanitizeUser((await getUser(userId))!)
		}
	}

	const data = {
		createdAt: Timestamp.now(),
		userId,
		full: authLevel === 'code'
	}
	const _session = await addDocument('sessions', data);
	cookies.set('sprigSession', _session.id, {
		path: '/',
		maxAge: 60 * 60 * 24 * 365,
		httpOnly: true,
		sameSite: 'lax',
		secure: true,
	})
	return {
		session: sanitizeSession({ id: _session.id, ...data } as Session),
		user: sanitizeUser((await getUser(userId))!)
	}
}

export const updateSessionAuthLevel = async (id: string, authLevel: 'email' | 'code'): Promise<void> => {
	await updateDocument('sessions', id, {
		full: authLevel === 'code'
	});
}

export const getGame = async (id: string | undefined): Promise<Game | null> => {
	if (!id) return null
	const _game = await getDocument('games', id);
	// const _game = await firestore.collection('games').doc(id).get()
	if (!_game.exists) return null
	return { id: _game.id, ..._game.data() } as Game
}

export const makeGame = async (ownerId: string, unprotected: boolean, name?: string, code?: string, tutorialName?: string, tutorialIndex?: number, isSavedOnBackend?: boolean): Promise<Game> => {
	
	const createdDate = Timestamp.now()
	const data = {
		ownerId,
		createdAt: createdDate,
		modifiedAt: createdDate,
		unprotected,
		name: name ?? generateGameName(),
		code: code ?? '',
		tutorialName: tutorialName ?? null,
		tutorialIndex: tutorialIndex ?? null,
		isSavedOnBackend: isSavedOnBackend ?? false,
	}
	const _game = await addDocument('games', data);
	return { id: _game.id, ...data } as Game
}

export const getUser = async (id: string): Promise<User | null> => {
	const _user = await getDocument('users', id);
	if (!_user.exists) return null
	return { id: _user.id, ..._user.data() } as User
}

export const getUserByEmail = async (email: string): Promise<User | null> => {
	const _users = await findDocument('users', ['email', '==', email]);
	if (_users.empty) return null
	return { id: _users.docs[0]!.id, ..._users.docs[0]!.data() } as User
}

export const getOrCreateUserForPartialSessionEmail = async (email: string, sessionInfo: SessionInfo | null): Promise<User | null> => {
	const existingUser = await getUserByEmail(email)
	if (existingUser) return sessionInfo?.user.id === existingUser.id ? existingUser : null
	return makeUser(email, null)
}

export const makeUser = async (email: string, username: string | null): Promise<User> => {
	const data = {
		email,
		username,
		createdAt: Timestamp.now()
	}
	const _user = await addDocument('users', data);
	return { id: _user.id, ...data } as User
}

export const makeLoginCode = async (userId: string): Promise<string> => {
	const code = await numberid(6)
	await addDocument('loginCodes', {
		codeHash: await sha256Hash(code),
		userId,
		createdAt: Timestamp.now(),
		expiresAt: Timestamp.fromMillis(Date.now() + loginCodeTtlMs)
	});

	return code
}

export const makeSnapshot = async (game: Game): Promise<Snapshot> => {
	const data = {
		gameId: game.id,
		ownerId: game.ownerId,
		name: game.name,
		ownerName: (await getUser(game.ownerId))!.username,
		code: game.code,
		createdAt: Timestamp.now()
	}
	const _snapshot = await addDocument('snapshots', data);
	return { id: _snapshot.id, ...data } as Snapshot
}

export const getSnapshotData = async (id: string): Promise<SnapshotData | null> => {
	const _snapshot = await getDocument('snapshots', id);
	if (!_snapshot.exists) return null
	const snapshot = { id: _snapshot.id, ..._snapshot.data() } as Snapshot

	const game = await getGame(snapshot.gameId)
	const user = await getUser(snapshot.ownerId)

	return {
		id: snapshot.id,
		createdAt: snapshot.createdAt,
		name: game?.name ?? snapshot.name,
		ownerName: user?.username ?? snapshot.ownerName,
		code: snapshot.code
	}
}

async function hashCodeToBigInt(string : string) : Promise<bigint>{
	return BigInt(`0x${ await sha256Hash(string)}`);
}

export async function isAccountWhitelistedToUseCollabAndSavingBetaFeatures(id: string, email: string) : Promise<boolean>{
	if(whitelistedBetaCollabAndSavingStratEmails.includes(email)) return true;
	if(process.env.PERCENT_OF_USERS_WHITELISTED_FOR_BETA_FEATURE == '0' || process.env.PERCENT_OF_USERS_WHITELISTED_FOR_BETA_FEATURE == undefined) return false;
	let hashedId = await hashCodeToBigInt(id);

	if(hashedId % BigInt(100) < BigInt(process.env.PERCENT_OF_USERS_WHITELISTED_FOR_BETA_FEATURE)){
		return true
	}
	return false;
}

export const moveGameToBackendSaving = async (game: Game): Promise<Game> => {
	return makeGame(game.ownerId, game.unprotected, game.name, game.code, game.tutorialName, game.tutorialIndex, true);
}
