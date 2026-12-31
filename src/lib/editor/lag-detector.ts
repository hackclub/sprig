export interface LagDetectorOptions {
	/** Ignore startup work (bundle eval, worker boot, font load, initial folds) */
	warmupMs?: number
	/** Ignore brief spikes right after returning to a backgrounded tab */
	resumeGraceMs?: number
	/** Double-rAF duration above which an interaction feels sluggish */
	slowMs?: number
	/** Double-rAF duration counted as a severe freeze (worth 2 slow samples) */
	severeMs?: number
	/** Outliers longer than this usually come from sleep or pausing, not typing lag */
	maxSampleMs?: number
	/** Rolling window in which lag samples accumulate */
	windowMs?: number
	/** Space sample starts apart so one hiccup burst doesn't trigger immediately */
	minSampleGapMs?: number
	/** Total score needed within windowMs to switch editors */
	triggerScore?: number
	startedAt?: number
}

interface LagSample {
	at: number
	weight: number
}

export interface LagDetector {
	canSample(now: number): boolean
	markSampleStart(now: number): void
	record(now: number, elapsedMs: number): boolean
	/** Pauses sampling without discarding prior evidence (e.g. tab switch or blur) */
	pause(now: number, graceMs?: number): void
	reset(now: number, graceMs?: number): void
}

const defaults = {
	warmupMs: 3000,
	resumeGraceMs: 2000,
	slowMs: 180,
	severeMs: 500,
	maxSampleMs: 2500,
	windowMs: 15_000,
	minSampleGapMs: 350,
	triggerScore: 4
}

export const createLagDetector = (options: LagDetectorOptions = {}): LagDetector => {
	const config = { ...defaults, ...options }
	let activeAfter = (options.startedAt ?? 0) + config.warmupMs
	let lastSampleStart = -Infinity
	let samples: LagSample[] = []
	let triggered = false

	const prune = (now: number) => {
		const cutoff = now - config.windowMs
		samples = samples.filter(({ at }) => at >= cutoff)
	}

	return {
		canSample(now) {
			return !triggered && now >= activeAfter && now - lastSampleStart >= config.minSampleGapMs
		},
		markSampleStart(now) {
			lastSampleStart = now
		},
		record(now, elapsedMs) {
			if (triggered || now < activeAfter) return false
			prune(now)
			if (elapsedMs < config.slowMs || elapsedMs > config.maxSampleMs) return false
			const weight = elapsedMs >= config.severeMs ? 2 : 1
			samples.push({ at: now, weight })
			const score = samples.reduce((total, sample) => total + sample.weight, 0)
			if (score < config.triggerScore) return false
			triggered = true
			return true
		},
		pause(now, graceMs = config.resumeGraceMs) {
			lastSampleStart = -Infinity
			activeAfter = Math.max(activeAfter, now + graceMs)
		},
		reset(now, graceMs = config.resumeGraceMs) {
			samples = []
			lastSampleStart = -Infinity
			activeAfter = Math.max(activeAfter, now + graceMs)
		}
	}
}

const modifierKeys = new Set(['Shift', 'Control', 'Alt', 'Meta'])

/**
 * Watches real user interactions inside the editor container using double-rAF
 * latency. This measures main-thread/compositor responsiveness triggered by
 * editing and scrolling across Chrome, Firefox and Safari while skipping idle
 * frames, unfocused/hidden tabs and outliers from sleep or pauses.
 */
export const watchEditorLag = (
	container: HTMLElement,
	onLag: () => void,
	isActive: () => boolean = () => true
): (() => void) => {
	const detector = createLagDetector({ startedAt: performance.now() })
	let stopped = false
	let pending = false
	let generation = 0
	let raf1 = 0
	let raf2 = 0

	const canMeasure = () => !stopped && !document.hidden && document.hasFocus() && isActive()

	const cancelProbe = () => {
		generation++
		pending = false
		if (raf1) cancelAnimationFrame(raf1)
		if (raf2) cancelAnimationFrame(raf2)
		raf1 = 0
		raf2 = 0
	}

	const stop = () => {
		if (stopped) return
		stopped = true
		cancelProbe()
		container.removeEventListener('keydown', onKeyDown, true)
		container.removeEventListener('input', scheduleProbe)
		container.removeEventListener('wheel', scheduleProbe)
		document.removeEventListener('visibilitychange', onVisibilityChange)
		window.removeEventListener('blur', onPause)
		window.removeEventListener('focus', onResume)
	}

	const scheduleProbe = () => {
		if (pending || !canMeasure()) return
		const start = performance.now()
		if (!detector.canSample(start)) return
		detector.markSampleStart(start)
		pending = true
		const probeGen = generation
		// Wait two frames so layout and paint triggered by the input are included
		raf1 = requestAnimationFrame(() => {
			raf1 = 0
			if (probeGen !== generation || !canMeasure()) {
				pending = false
				return
			}
			raf2 = requestAnimationFrame(() => {
				raf2 = 0
				pending = false
				if (probeGen !== generation || !canMeasure()) return
				const end = performance.now()
				if (detector.record(end, end - start)) {
					stop()
					onLag()
				}
			})
		})
	}

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.ctrlKey || event.metaKey || event.altKey || modifierKeys.has(event.key)) return
		scheduleProbe()
	}

	const onPause = () => {
		cancelProbe()
		detector.pause(performance.now())
	}

	const onResume = () => {
		detector.pause(performance.now())
	}

	const onVisibilityChange = () => {
		if (document.hidden) onPause()
		else onResume()
	}

	// Capture keydown so synchronous editor work inside the key handler is measured too
	container.addEventListener('keydown', onKeyDown, { capture: true, passive: true })
	container.addEventListener('input', scheduleProbe, { passive: true })
	container.addEventListener('wheel', scheduleProbe, { passive: true })
	document.addEventListener('visibilitychange', onVisibilityChange)
	window.addEventListener('blur', onPause)
	window.addEventListener('focus', onResume)

	return stop
}
