export type JsTokenKind = 'line-comment' | 'block-comment' | 'string' | 'regex' | 'backtick'

export interface JsToken {
	kind: JsTokenKind
	from: number
	to: number
}

const regexKeywords = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'case', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await'])
const regexPunctuators = new Set(['(', '[', '{', ',', ';', '=', ':', '!', '?', '&', '|', '+', '-', '*', '%', '^', '~', '<', '>'])

type Previous = { type: 'value' } | { type: 'word', text: string } | { type: 'punct', char: string } | null

const canStartRegex = (previous: Previous): boolean => {
	if (!previous) return true
	if (previous.type === 'punct') return regexPunctuators.has(previous.char)
	return previous.type === 'word' && regexKeywords.has(previous.text)
}

const isWord = (char: string): boolean => /[A-Za-z0-9_$]/.test(char)

/**
 * Walks JavaScript, skipping over comments, strings, regular expressions and template literals.
 * A visitor can return a position to resume scanning from (used to pair template delimiters).
 * Returning nothing consumes the token as a whole.
 */
export const scanJs = (code: string, visit: (token: JsToken) => number | void): void => {
	let i = 0
	let previous: Previous = null

	while (i < code.length) {
		const char = code[i]!
		const next = code[i + 1]

		if (char === '/' && next === '/') {
			const newline = code.indexOf('\n', i + 2)
			const end = newline < 0 ? code.length : newline
			const resume = visit({ kind: 'line-comment', from: i, to: end })
			if (typeof resume === 'number') { i = resume; previous = { type: 'value' }; continue }
			i = end
			continue
		}

		if (char === '/' && next === '*') {
			const close = code.indexOf('*/', i + 2)
			const end = close < 0 ? code.length : close + 2
			const resume = visit({ kind: 'block-comment', from: i, to: end })
			if (typeof resume === 'number') { i = resume; previous = { type: 'value' }; continue }
			i = end
			continue
		}

		if (char === '"' || char === "'") {
			let end = i + 1
			while (end < code.length) {
				const c = code[end]!
				if (c === '\\') end += 2
				else if (c === char) { end++; break }
				else if (c === '\n') break
				else end++
			}
			visit({ kind: 'string', from: i, to: end })
			previous = { type: 'value' }
			i = end
			continue
		}

		if (char === '`') {
			const resume = visit({ kind: 'backtick', from: i, to: i + 1 })
			if (typeof resume === 'number') { i = resume; previous = { type: 'value' }; continue }
			let end = i + 1
			while (end < code.length) {
				const c = code[end]!
				if (c === '\\') end += 2
				else if (c === '`') { end++; break }
				else end++
			}
			previous = { type: 'value' }
			i = end
			continue
		}

		if (char === '/' && next !== '/' && next !== '*' && canStartRegex(previous)) {
			let end = i + 1
			let inClass = false
			let closed = false
			while (end < code.length) {
				const c = code[end]!
				if (c === '\\') end += 2
				else if (c === '\n') break
				else if (c === '[') { inClass = true; end++ }
				else if (c === ']') { inClass = false; end++ }
				else if (c === '/' && !inClass) { end++; closed = true; break }
				else end++
			}
			if (closed) {
				while (end < code.length && /[a-z]/i.test(code[end]!)) end++
				visit({ kind: 'regex', from: i, to: end })
				previous = { type: 'value' }
				i = end
				continue
			}
		}

		if (/\s/.test(char)) {
			i++
			continue
		}

		if (/[A-Za-z_$]/.test(char)) {
			let end = i + 1
			while (end < code.length && isWord(code[end]!)) end++
			previous = { type: 'word', text: code.slice(i, end) }
			i = end
			continue
		}

		if (/[0-9]/.test(char)) {
			let end = i + 1
			while (end < code.length && /[\w.]/.test(code[end]!)) end++
			previous = { type: 'value' }
			i = end
			continue
		}

		if ((char === '+' || char === '-') && next === char) {
			previous = previous && (previous.type === 'value' || (previous.type === 'word' && !regexKeywords.has(previous.text)))
				? { type: 'value' }
				: { type: 'punct', char }
			i += 2
			continue
		}

		previous = { type: 'punct', char }
		i++
	}
}
