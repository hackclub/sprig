import type { NormalizedError } from '../state'

export type SerializableLogArg = string | number | boolean | null

const maxLogArgLength = 10 * 1024

const truncate = (value: string): string => value.length <= maxLogArgLength ? value : value.slice(0, maxLogArgLength) + '…'

export const serializeLogArg = (arg: unknown): SerializableLogArg => {
	if (arg === null) return null
	if (arg === undefined) return 'undefined'
	if (typeof arg === 'number') return Number.isFinite(arg) ? arg : String(arg)
	if (typeof arg === 'boolean') return arg
	if (typeof arg === 'string') return truncate(arg)

	try {
		const json = JSON.stringify(arg)
		return truncate(json !== undefined ? json : String(arg))
	} catch {
		return truncate(String(arg))
	}
}

export type ParentToSandboxMessage =
	| { type: 'INIT', channelId: string }
	| { type: 'RUN_GAME', channelId: string, code: string, muted: boolean }
	| { type: 'STOP_GAME', channelId: string }
	| { type: 'KEY_DOWN', channelId: string, key: string }
	| { type: 'MUTE_CHANGED', channelId: string, muted: boolean }
	| { type: 'EXTRACT_BITMAPS', channelId: string, code: string }

export type SandboxReadyMessage = { type: 'READY', secret: string }

export type SandboxToParentMessage =
	| { type: 'STOPPED', channelId: string }
	| { type: 'GAME_ERROR', channelId: string, error: NormalizedError }
	| { type: 'CONSOLE_LOG', channelId: string, args: SerializableLogArg[], nums: number[], isErr: false }
	| { type: 'CONSOLE_ERROR', channelId: string, args: SerializableLogArg[], nums: number[], isErr: true }
	| { type: 'BITMAPS_CHANGED', channelId: string, bitmaps: [string, string][] }
	| { type: 'SHORTCUT_KEY', channelId: string, key: string, code?: string, ctrlKey: boolean, metaKey: boolean, shiftKey: boolean, altKey: boolean }

export const isParentToSandboxMessage = (value: unknown): value is ParentToSandboxMessage => {
	if (!value || typeof value !== 'object') return false

	const message = value as Record<string, unknown>
	if (typeof message.type !== 'string') return false

	if (message.type === 'INIT') return typeof message.channelId === 'string'
	if (typeof message.channelId !== 'string') return false

	switch (message.type) {
		case 'RUN_GAME':
			return typeof message.code === 'string' && typeof message.muted === 'boolean'
		case 'STOP_GAME':
			return true
		case 'KEY_DOWN':
			return typeof message.key === 'string'
		case 'MUTE_CHANGED':
			return typeof message.muted === 'boolean'
		case 'EXTRACT_BITMAPS':
			return typeof message.code === 'string'
		default:
			return false
	}
}

const maxLogArgs = 20
const maxErrorDescriptionLength = 2000
const maxBitmapEntries = 64
const maxBitmapLength = 256 * 1024

const isSerializableLogArg = (value: unknown): value is SerializableLogArg =>
	value === null
	|| typeof value === 'boolean'
	|| (typeof value === 'number' && Number.isFinite(value))
	|| (typeof value === 'string' && value.length <= maxLogArgLength)

const isGameError = (value: unknown): boolean => {
	if (!value || typeof value !== 'object') return false
	const error = value as Record<string, unknown>
	return typeof error.description === 'string' && error.description.length <= maxErrorDescriptionLength
		&& (error.line === undefined || (typeof error.line === 'number' && Number.isFinite(error.line)))
		&& (error.column === undefined || (typeof error.column === 'number' && Number.isFinite(error.column)))
}

export const isSandboxToParentMessage = (value: unknown): value is SandboxToParentMessage => {
	if (!value || typeof value !== 'object') return false

	const message = value as Record<string, unknown>
	if (typeof message.type !== 'string' || typeof message.channelId !== 'string' || message.channelId.length > 128) return false

	switch (message.type) {
		case 'STOPPED':
			return true
		case 'GAME_ERROR':
			return isGameError(message.error)
		case 'CONSOLE_LOG':
		case 'CONSOLE_ERROR': {
			const isErr = message.type === 'CONSOLE_ERROR'
			return message.isErr === isErr
				&& Array.isArray(message.args) && message.args.length <= maxLogArgs && message.args.every(isSerializableLogArg)
				&& Array.isArray(message.nums) && message.nums.length <= 2 && message.nums.every(num => typeof num === 'number' && Number.isFinite(num))
		}
		case 'BITMAPS_CHANGED':
			return Array.isArray(message.bitmaps) && message.bitmaps.length <= maxBitmapEntries
				&& message.bitmaps.every(entry => Array.isArray(entry) && entry.length === 2
					&& entry.every(part => typeof part === 'string' && part.length <= maxBitmapLength))
		case 'SHORTCUT_KEY':
			return typeof message.key === 'string' && message.key.length <= 32
				&& typeof message.ctrlKey === 'boolean' && typeof message.metaKey === 'boolean'
				&& typeof message.shiftKey === 'boolean' && typeof message.altKey === 'boolean'
				&& (message.code === undefined || typeof message.code === 'string')
		default:
			return false
	}
}

export const isSandboxReadyMessage = (value: unknown): value is SandboxReadyMessage => {
	if (!value || typeof value !== 'object') return false
	const message = value as Record<string, unknown>
	return message.type === 'READY' && typeof message.secret === 'string' && message.secret.length > 0
}