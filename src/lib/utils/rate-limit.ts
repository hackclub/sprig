interface RateLimitOptions {
	limit: number
	windowMs: number
	maxKeys?: number
	now?: () => number
}

interface Window {
	startedAt: number
	count: number
}

/** A bounded per-key fixed-window limiter. Keys are evicted oldest-first. */
export const createRateLimiter = ({ limit, windowMs, maxKeys = 1000, now = Date.now }: RateLimitOptions) => {
	const windows = new Map<string, Window>()
	return (key: string): boolean => {
		const timestamp = now()
		let current = windows.get(key)
		if (!current || timestamp - current.startedAt >= windowMs) {
			current = { startedAt: timestamp, count: 0 }
			windows.set(key, current)
		}
		current.count++
		if (windows.size > maxKeys) {
			const oldest = windows.keys().next().value as string | undefined
			if (oldest !== undefined) windows.delete(oldest)
		}
		return current.count <= limit
	}
}
