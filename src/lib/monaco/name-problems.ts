// TypeScript complains about plenty of code that works, so only pass on what is nearly
// always a mistake: unknown names, using something too early and changing a constant.
const usefulCodes = new Set([2304, 2552, 2448, 2588])
// Only missing-name diagnostics can be excused by a browser global with the same name
const unknownNameCodes = new Set([2304, 2552])
// Not part of Sprig, but they do work in the browser
const browserNames = new Set(['window', 'document', 'performance', 'structuredClone', 'requestAnimationFrame', 'cancelAnimationFrame', 'localStorage', 'crypto', 'fetch', 'Image', 'Audio', 'alert', 'prompt', 'navigator', 'location', 'btoa', 'atob', 'queueMicrotask'])

export interface NameProblem {
	code: number
	start?: number
	length?: number
	messageText: string | { messageText: string }
}

// From 8000 on they're about types, which plain JavaScript can't have
export const isSyntaxProblem = ({ code }: NameProblem): boolean => code < 8000

export const isUsefulProblem = ({ code, messageText }: NameProblem): boolean => {
	if (!usefulCodes.has(code)) return false
	if (!unknownNameCodes.has(code)) return true
	const message = typeof messageText === 'string' ? messageText : messageText.messageText
	return !browserNames.has(message.match(/'([^']+)'/)?.[1] ?? '')
}
