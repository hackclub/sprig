/** Requires a same-origin browser context for credentialed or state-changing requests. */
export const isSameOriginRequest = (request: Request): boolean => {
	const origin = request.headers.get('origin')
	if (origin) return origin === new URL(request.url).origin
	if (request.method !== 'GET' && request.method !== 'HEAD') return false
	const site = request.headers.get('sec-fetch-site')
	return !site || site === 'same-origin' || site === 'none'
}
