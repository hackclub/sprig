/** Only fetch public Sprig source files, never an arbitrary URL supplied by a caller. */
export const normalizeSprigRawUrl = (value: string | null): string | null => {
	if (!value) return null
	try {
		const url = new URL(value)
		if (url.protocol !== 'https:' || url.hostname !== 'raw.githubusercontent.com' || url.username || url.password || url.port) return null
		const parts = url.pathname.split('/').filter(Boolean)
		if (parts.length < 4 || parts[0] !== 'hackclub' || parts[1] !== 'sprig') return null
		if (parts.some(part => part === '.' || part === '..')) return null
		url.search = ''
		url.hash = ''
		return url.toString()
	} catch {
		return null
	}
}

export const maxSprigSourceBytes = 2 * 1024 * 1024

export const isOversizedSource = (text: string, maxBytes = maxSprigSourceBytes): boolean =>
	text.length > maxBytes || new TextEncoder().encode(text).byteLength > maxBytes

/** Reads at most maxBytes, cancelling the response instead of buffering an unbounded body. */
export const readTextWithLimit = async (response: Response, maxBytes = maxSprigSourceBytes): Promise<string | null> => {
	const declared = Number(response.headers.get('content-length'))
	if (Number.isFinite(declared) && declared > maxBytes) return null
	if (!response.body) {
		const text = await response.text()
		return new TextEncoder().encode(text).byteLength <= maxBytes ? text : null
	}
	const reader = response.body.getReader()
	const decoder = new TextDecoder()
	let total = 0
	let text = ''
	while (true) {
		const { done, value } = await reader.read()
		if (done) break
		total += value.byteLength
		if (total > maxBytes) {
			await reader.cancel()
			return null
		}
		text += decoder.decode(value, { stream: true })
	}
	text += decoder.decode()
	return text
}
