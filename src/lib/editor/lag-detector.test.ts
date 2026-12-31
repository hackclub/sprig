import { afterEach, expect, test, vi } from 'vitest'
import { createLagDetector, watchEditorLag } from './lag-detector'

afterEach(() => {
	vi.unstubAllGlobals()
})

test('ignores startup warmup and normal frames including 30 fps displays', () => {
	const detector = createLagDetector({ startedAt: 1000 })
	expect(detector.canSample(2500)).toBe(false)
	expect(detector.record(2500, 900)).toBe(false)
	expect(detector.canSample(4000)).toBe(true)
	for (let i = 0; i < 10; i++) {
		expect(detector.record(4000 + i * 500, 67)).toBe(false)
	}
})

test('ignores isolated slow spikes and huge sleep outliers', () => {
	const detector = createLagDetector({ startedAt: 0 })
	expect(detector.record(4000, 220)).toBe(false)
	expect(detector.record(5000, 220)).toBe(false)
	expect(detector.record(6000, 220)).toBe(false)
	expect(detector.record(7000, 3000)).toBe(false)
})

test('switches after sustained slow samples and only triggers once', () => {
	const detector = createLagDetector({ startedAt: 0 })
	expect(detector.record(4000, 200)).toBe(false)
	expect(detector.record(5000, 200)).toBe(false)
	expect(detector.record(6000, 200)).toBe(false)
	expect(detector.record(7000, 200)).toBe(true)
	expect(detector.canSample(8000)).toBe(false)
	expect(detector.record(8000, 900)).toBe(false)
})

test('switches faster on severe freezes or a mix of severe and slow frames', () => {
	const severe = createLagDetector({ startedAt: 0 })
	expect(severe.record(4000, 600)).toBe(false)
	expect(severe.record(5000, 600)).toBe(true)

	const mixed = createLagDetector({ startedAt: 0 })
	expect(mixed.record(4000, 600)).toBe(false)
	expect(mixed.record(5000, 200)).toBe(false)
	expect(mixed.record(6000, 200)).toBe(true)
})

test('spaces sample starts apart and expires old samples outside the window', () => {
	const detector = createLagDetector({ startedAt: 0 })
	detector.markSampleStart(4000)
	expect(detector.canSample(4200)).toBe(false)
	expect(detector.canSample(4350)).toBe(true)

	expect(detector.record(4000, 250)).toBe(false)
	expect(detector.record(5000, 250)).toBe(false)
	expect(detector.record(6000, 250)).toBe(false)
	// First sample is outside the 15s window by t = 19001
	expect(detector.record(19_001, 250)).toBe(false)
	expect(detector.record(19_500, 250)).toBe(true)
})

test('pause keeps prior lag evidence while reset clears it', () => {
	const paused = createLagDetector({ startedAt: 0 })
	expect(paused.record(4000, 600)).toBe(false)
	paused.pause(5000)
	expect(paused.canSample(6500)).toBe(false)
	expect(paused.record(6500, 600)).toBe(false)
	expect(paused.canSample(7000)).toBe(true)
	expect(paused.record(7000, 600)).toBe(true)

	const reset = createLagDetector({ startedAt: 0 })
	expect(reset.record(4000, 600)).toBe(false)
	reset.reset(5000)
	expect(reset.record(7000, 600)).toBe(false)
	expect(reset.record(8000, 600)).toBe(true)
})

const createFakeDom = () => {
	const makeTarget = () => {
		const listeners = new Map<string, Set<EventListener>>()
		return {
			addEventListener(type: string, fn: EventListener) {
				if (!listeners.has(type)) listeners.set(type, new Set())
				listeners.get(type)!.add(fn)
			},
			removeEventListener(type: string, fn: EventListener) {
				listeners.get(type)?.delete(fn)
			},
			emit(type: string, event: Partial<KeyboardEvent> = {}) {
				for (const fn of [...(listeners.get(type) ?? [])]) fn(event as Event)
			},
			count(type: string) {
				return listeners.get(type)?.size ?? 0
			}
		}
	}

	let now = 0
	let nextRaf = 1
	const rafs = new Map<number, FrameRequestCallback>()
	const container = makeTarget()
	const doc = { ...makeTarget(), hidden: false, hasFocus: () => true }
	const win = makeTarget()

	vi.stubGlobal('performance', { now: () => now })
	vi.stubGlobal('document', doc)
	vi.stubGlobal('window', win)
	vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
		const id = nextRaf++
		rafs.set(id, cb)
		return id
	})
	vi.stubGlobal('cancelAnimationFrame', (id: number) => { rafs.delete(id) })

	const flushRaf = (advanceMs: number) => {
		now += advanceMs
		const batch = [...rafs.entries()]
		rafs.clear()
		for (const [, cb] of batch) cb(now)
	}

	return {
		container,
		doc,
		win,
		rafs,
		setNow: (t: number) => { now = t },
		flushRaf
	}
}

test('watchEditorLag ignores modifiers/shortcuts/unfocused/hidden/inactive and triggers after real lag', () => {
	const dom = createFakeDom()
	let active = true
	const onLag = vi.fn()
	const stop = watchEditorLag(dom.container as unknown as HTMLElement, onLag, () => active)

	dom.setNow(4000)
	// Ignored inputs never schedule rAF
	dom.container.emit('keydown', { key: 'Shift' })
	dom.container.emit('keydown', { key: 's', ctrlKey: true })
	dom.container.emit('keydown', { key: 'k', metaKey: true })
	dom.doc.hidden = true
	dom.container.emit('input')
	dom.doc.hidden = false
	dom.doc.hasFocus = () => false
	dom.container.emit('wheel')
	dom.doc.hasFocus = () => true
	expect(dom.rafs.size).toBe(0)

	// Probe cancelled when modal opens before raf2 finishes
	dom.container.emit('keydown', { key: 'a' })
	dom.flushRaf(300)
	active = false
	dom.flushRaf(300)
	expect(onLag).not.toHaveBeenCalled()
	active = true

	// Blur cancels in-flight probe and pauses without losing later detection
	dom.setNow(5000)
	dom.container.emit('keydown', { key: 'a' })
	dom.win.emit('blur')
	expect(dom.rafs.size).toBe(0)

	// First severe stall after blur grace period
	dom.setNow(7100)
	dom.container.emit('keydown', { key: 'a' })
	dom.flushRaf(300)
	dom.flushRaf(300)
	expect(onLag).not.toHaveBeenCalled()

	// Brief visibility flicker pauses without discarding the first stall
	dom.doc.emit('visibilitychange')
	dom.setNow(10_000)
	dom.container.emit('wheel')
	dom.flushRaf(300)
	dom.flushRaf(300)
	expect(onLag).toHaveBeenCalledTimes(1)

	// Stops and cleans up all listeners once triggered
	expect(dom.container.count('keydown')).toBe(0)
	expect(dom.container.count('input')).toBe(0)
	expect(dom.container.count('wheel')).toBe(0)
	expect(dom.doc.count('visibilitychange')).toBe(0)
	expect(dom.win.count('blur')).toBe(0)
	expect(dom.win.count('focus')).toBe(0)
	stop()
})

test('grants a fresh grace period when returning to a hidden tab or refocusing the window', () => {
	const dom = createFakeDom()
	const onLag = vi.fn()
	const stop = watchEditorLag(dom.container as unknown as HTMLElement, onLag)
	dom.setNow(4000)

	// Tab hidden for a long time: grace starts when it becomes visible again
	dom.doc.hidden = true
	dom.doc.emit('visibilitychange')
	dom.setNow(20_000)
	dom.doc.hidden = false
	dom.doc.emit('visibilitychange')
	dom.container.emit('keydown', { key: 'a' })
	expect(dom.rafs.size).toBe(0)
	dom.setNow(22_100)
	dom.container.emit('keydown', { key: 'a' })
	expect(dom.rafs.size).toBe(1)
	dom.flushRaf(300)
	dom.flushRaf(300)
	expect(onLag).not.toHaveBeenCalled()

	// Window blur then focus after a long pause also gets a fresh grace
	dom.win.emit('blur')
	dom.setNow(40_000)
	dom.win.emit('focus')
	dom.container.emit('keydown', { key: 'a' })
	expect(dom.rafs.size).toBe(0)
	dom.setNow(42_100)
	dom.container.emit('keydown', { key: 'a' })
	expect(dom.rafs.size).toBe(1)
	stop()
})
