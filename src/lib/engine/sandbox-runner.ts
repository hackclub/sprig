import type { NormalizedError } from '../state'
import { runGame, runGameHeadless } from '.'
import { freezeMessagePort } from './sandbox-realm'
import {
	type ParentToSandboxMessage,
	type SandboxReadyMessage,
	type SandboxToParentMessage,
	isParentToSandboxMessage,
	serializeLogArg,
} from './sandbox-protocol'

const canvas = document.getElementById('sprig-sandbox-screen') as HTMLCanvasElement | null

if (!canvas) throw new Error('Missing Sprig sandbox canvas')

let channelId: string | null = null
let cleanup: (() => void) | undefined
let stopActiveTunes: (() => void) | undefined
let isMuted = false

const serializeError = (error: NormalizedError): NormalizedError => ({
	description: error.description,
	line: error.line,
	column: error.column,
	raw: error.raw instanceof Error
		? {
			name: error.raw.name,
			message: error.raw.message,
			stack: error.raw.stack,
		}
		: String(error.raw),
})

const channel = new MessageChannel()
const port = channel.port1

const post = (message: SandboxToParentMessage): void => {
	port.postMessage(message)
}

const stopGame = (): void => {
	cleanup?.()
	cleanup = undefined
	stopActiveTunes = undefined
	if (channelId) post({ type: 'STOPPED', channelId })
}

const run = (message: Extract<ParentToSandboxMessage, { type: 'RUN_GAME' }>): void => {
	stopGame()
	isMuted = message.muted

	const result = runGame(
		message.code,
		canvas,
		(error) => post({ type: 'GAME_ERROR', channelId: message.channelId, error: serializeError(error) }),
		{
			onConsole: ({ args, nums, isErr }) => post({
				type: isErr ? 'CONSOLE_ERROR' : 'CONSOLE_LOG',
				channelId: message.channelId,
				args: args.map(serializeLogArg),
				nums,
				isErr,
			}),
			onBitmaps: (bitmaps) => post({ type: 'BITMAPS_CHANGED', channelId: message.channelId, bitmaps }),
			isMuted: () => isMuted,
		}
	)

	canvas.focus()
	cleanup = result?.cleanup
	stopActiveTunes = result?.stopTunes
	if (result?.error) post({ type: 'GAME_ERROR', channelId: message.channelId, error: serializeError(result.error) })
}

port.onmessage = (event: MessageEvent) => {
	if (!isParentToSandboxMessage(event.data)) return

	const message = event.data
	if (message.type === 'INIT') {
		if (!channelId) channelId = message.channelId
		return
	}

	if (!channelId || message.channelId !== channelId) return

	switch (message.type) {
		case 'RUN_GAME':
			run(message)
			break
		case 'STOP_GAME':
			stopGame()
			break
		case 'KEY_DOWN':
			canvas.dispatchEvent(new KeyboardEvent('keydown', { key: message.key }))
			break
		case 'MUTE_CHANGED':
			isMuted = message.muted
			if (isMuted) stopActiveTunes?.()
			break
		case 'EXTRACT_BITMAPS':
			runGameHeadless(message.code, (bitmaps) => {
				if (channelId) post({ type: 'BITMAPS_CHANGED', channelId, bitmaps })
			})
			break
	}
}

window.addEventListener('keydown', (event) => {
	// Only return focus to the editor. Never forward run/save/publish shortcuts.
	if (event.key === 'Escape' && !event.ctrlKey && !event.metaKey && !event.altKey) {
		if (channelId) {
			post({
				type: 'SHORTCUT_KEY',
				channelId,
				key: event.key,
				code: event.code,
				ctrlKey: event.ctrlKey,
				metaKey: event.metaKey,
				shiftKey: event.shiftKey,
				altKey: event.altKey,
			})
		}
	}
})

// The game runs in this realm via new Function. Freeze the port after installing
// its handler and before READY lets the parent send any game code.
freezeMessagePort(port)

const secret = location.hash.slice(1)
if (secret) {
	const ready: SandboxReadyMessage = { type: 'READY', secret }
	const parentOrigin = new URL(location.href).origin
	window.parent.postMessage(ready, parentOrigin, [channel.port2])
}
