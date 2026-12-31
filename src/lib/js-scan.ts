export type JsTokenKind = 'line-comment' | 'block-comment' | 'string' | 'regex' | 'backtick'

export interface JsToken {
	kind: JsTokenKind
	from: number
	to: number
}

const regexKeywords = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'case', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await'])
const regexPunctuators = new Set(['(', '[', '{', ',', ';', '=', ':', '!', '?', '&', '|', '+', '-', '*', '%', '^', '~', '<', '>'])
const controlKeywords = new Set(['if', 'while', 'for', 'with'])

type Previous = { type: 'value' } | { type: 'word', text: string } | { type: 'punct', char: string } | { type: 'control' } | null

const canStartRegex = (previous: Previous): boolean => {
	if (!previous) return true
	if (previous.type === 'punct') return regexPunctuators.has(previous.char)
	if (previous.type === 'control') return true
	return previous.type === 'word' && regexKeywords.has(previous.text)
}

const isWord = (char: string): boolean => /[A-Za-z0-9_$]/.test(char)

/** Skips an escape, treating backslash + CRLF as one JavaScript line continuation. */
export const skipJsEscape = (code: string, start: number): number =>
	code[start + 1] === '\r' && code[start + 2] === '\n' ? start + 3 : start + 2

const skipString = (code: string, start: number): number => {
	const quote = code[start]
	let i = start + 1
	while (i < code.length) {
		const char = code[i]!
		if (char === '\\') { i = skipJsEscape(code, i); continue }
		if (char === quote) return i + 1
		if (char === '\n') return i
		i++
	}
	return code.length
}

const skipLineComment = (code: string, start: number): number => {
	const newline = code.indexOf('\n', start + 2)
	return newline < 0 ? code.length : newline
}

const skipBlockComment = (code: string, start: number): number => {
	const close = code.indexOf('*/', start + 2)
	return close < 0 ? code.length : close + 2
}

const skipRegex = (code: string, start: number): number | null => {
	let i = start + 1
	let inClass = false
	while (i < code.length) {
		const char = code[i]!
		if (char === '\\') { i = skipJsEscape(code, i); continue }
		if (char === '\n') return null
		if (char === '[') inClass = true
		else if (char === ']') inClass = false
		else if (char === '/' && !inClass) {
			i++
			while (i < code.length && /[a-z]/i.test(code[i]!)) i++
			return i
		}
		i++
	}
	return null
}

const maxTemplateDepth = 64

function skipTemplate(code: string, start: number, depth = 0): number {
	if (depth > maxTemplateDepth) return code.length
	let i = start + 1
	while (i < code.length) {
		const char = code[i]!
		if (char === '\\') { i = skipJsEscape(code, i); continue }
		if (char === '`') return i + 1
		if (char === '$' && code[i + 1] === '{') {
			i = skipTemplateExpression(code, i + 2, depth + 1)
			continue
		}
		i++
	}
	return code.length
}

function skipTemplateExpression(code: string, start: number, depth: number): number {
	if (depth > maxTemplateDepth) return code.length
	let braces = 1
	let i = start
	let previous: Previous = null
	const parens: boolean[] = []

	while (i < code.length) {
		const char = code[i]!
		const next = code[i + 1]

		if (char === '"' || char === "'") {
			i = skipString(code, i)
			previous = { type: 'value' }
			continue
		}
		if (char === '`') {
			i = skipTemplate(code, i, depth)
			previous = { type: 'value' }
			continue
		}
		if (char === '/' && next === '/') {
			i = skipLineComment(code, i)
			continue
		}
		if (char === '/' && next === '*') {
			i = skipBlockComment(code, i)
			continue
		}
		if (char === '/' && canStartRegex(previous)) {
			const end = skipRegex(code, i)
			if (end !== null) {
				i = end
				previous = { type: 'value' }
				continue
			}
		}
		if (char === '{') {
			braces++
			previous = { type: 'punct', char }
			i++
			continue
		}
		if (char === '}') {
			braces--
			i++
			if (braces === 0) return i
			previous = { type: 'punct', char }
			continue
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
		if (char === '(') {
			parens.push(previous?.type === 'word' && controlKeywords.has(previous.text))
			previous = { type: 'punct', char }
			i++
			continue
		}
		if (char === ')') {
			const control = parens.pop() ?? false
			previous = control ? { type: 'control' } : { type: 'punct', char }
			i++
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
	return code.length
}

/**
 * Walks JavaScript, skipping over comments, strings, regular expressions and template literals.
 * A visitor can return a position to resume scanning from (used to pair template delimiters).
 * Returning nothing consumes the token as a whole.
 */
export const scanJs = (code: string, visit: (token: JsToken) => number | void): void => {
	let i = 0
	let previous: Previous = null
	const parens: boolean[] = []

	while (i < code.length) {
		const char = code[i]!
		const next = code[i + 1]

		if (char === '/' && next === '/') {
			const end = skipLineComment(code, i)
			const resume = visit({ kind: 'line-comment', from: i, to: end })
			if (typeof resume === 'number') { i = resume; previous = { type: 'value' }; continue }
			i = end
			continue
		}

		if (char === '/' && next === '*') {
			const end = skipBlockComment(code, i)
			const resume = visit({ kind: 'block-comment', from: i, to: end })
			if (typeof resume === 'number') { i = resume; previous = { type: 'value' }; continue }
			i = end
			continue
		}

		if (char === '"' || char === "'") {
			const end = skipString(code, i)
			visit({ kind: 'string', from: i, to: end })
			previous = { type: 'value' }
			i = end
			continue
		}

		if (char === '`') {
			const resume = visit({ kind: 'backtick', from: i, to: i + 1 })
			if (typeof resume === 'number') { i = resume; previous = { type: 'value' }; continue }
			i = skipTemplate(code, i)
			previous = { type: 'value' }
			continue
		}

		if (char === '/' && next !== '/' && next !== '*' && canStartRegex(previous)) {
			const end = skipRegex(code, i)
			if (end !== null) {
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

		if (char === '(') {
			parens.push(previous?.type === 'word' && controlKeywords.has(previous.text))
			previous = { type: 'punct', char }
			i++
			continue
		}

		if (char === ')') {
			const control = parens.pop() ?? false
			previous = control ? { type: 'control' } : { type: 'punct', char }
			i++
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
