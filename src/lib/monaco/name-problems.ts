// TypeScript complains about plenty of code that works, so only pass on what is nearly
// always a mistake: unknown names, using something too early and changing a constant.
const usefulCodes = new Set([2304, 2552, 2448, 2588])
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

/** With a ` missing, code and sprites trade places and everything after it looks wrong */
export const hasOpenTemplate = (code: string): boolean => code.split('`').length % 2 === 0

export const isUsefulProblem = ({ code, messageText }: NameProblem): boolean => {
	const message = typeof messageText === 'string' ? messageText : messageText.messageText
	return usefulCodes.has(code) && !browserNames.has(message.match(/'([^']+)'/)?.[1] ?? '')
}
