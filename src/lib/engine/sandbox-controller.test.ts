import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SandboxedGameController } from './sandbox-controller'

const frameWindow = {}
let page: EventTarget
let iframe: EventTarget & { src: string, contentWindow: object, focus(): void }

/** What the sandbox page does when it opens */
const connect = (secret: string) => {
	const { port1, port2 } = new MessageChannel()
	const received: string[] = []
	port1.onmessage = event => received.push(event.data.type)
	page.dispatchEvent(Object.assign(new Event('message'), { source: frameWindow, data: { type: 'READY', secret }, ports: [port2] }))
	return { received, port: port1 }
}
const secret = () => iframe.src.split('#')[1]!
const load = () => iframe.dispatchEvent(new Event('load'))

beforeEach(() => {
	page = new EventTarget()
	iframe = Object.assign(new EventTarget(), { src: '', contentWindow: frameWindow, focus() {} })
	vi.stubGlobal('window', page)
})
afterEach(() => vi.unstubAllGlobals())

test('a game that reloads its page can be run again', async () => {
	const onReload = vi.fn()
	const controller = new SandboxedGameController(iframe as any, { onReload })
	const oldSecret = secret()
	const first = connect(oldSecret)
	load()
	expect(onReload).not.toHaveBeenCalled()

	load()
	expect(onReload).toHaveBeenCalledOnce()
	expect(secret()).not.toBe(oldSecret)

	controller.run('')
	const old = connect(oldSecret)
	const next = connect(secret())
	load()
	await vi.waitFor(() => expect(next.received).toContain('RUN_GAME'))
	expect(old.received).toEqual([])
	expect(onReload).toHaveBeenCalledOnce()

	controller.destroy()
	for (const { port } of [first, old, next]) port.close()
})
