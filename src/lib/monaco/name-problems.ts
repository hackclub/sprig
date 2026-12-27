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

export const isUsefulProblem = ({ code, messageText }: NameProblem): boolean => {
	const message = typeof messageText === 'string' ? messageText : messageText.messageText
	return usefulCodes.has(code) && !browserNames.has(message.match(/'([^']+)'/)?.[1] ?? '')
}
