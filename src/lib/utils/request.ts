export const getClientIp = (request: Request): string =>
	// On Vercel the edge overwrites these; x-real-ip is set by the platform and first.
	request.headers.get('x-real-ip')?.trim()
		|| request.headers.get('x-vercel-forwarded-for')?.split(',').at(-1)?.trim()
		|| request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
		|| 'unknown'

const trustedOrigins = (request: Request): Set<string> => {
	const origins = new Set([new URL(request.url).origin])
	const serverBase = typeof process !== 'undefined' ? process.env?.SPRIG_BASE_URL : undefined
	for (const configured of [import.meta.env.SITE, serverBase]) {
		if (typeof configured !== 'string' || !configured) continue
		try {
			origins.add(new URL(configured).origin)
		} catch {
			// Ignore malformed configured origins.
		}
	}
	return origins
}

/** Requires a same-origin browser context for credentialed or state-changing requests. */
export const isSameOriginRequest = (request: Request): boolean => {
	const origin = request.headers.get('origin')
	if (origin) return trustedOrigins(request).has(origin)
	if (request.method !== 'GET' && request.method !== 'HEAD') return false
	const site = request.headers.get('sec-fetch-site')
	return !site || site === 'same-origin' || site === 'none'
}
