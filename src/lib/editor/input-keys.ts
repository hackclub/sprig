import type { SyntaxNode, Tree } from '@lezer/common'
import { VALID_INPUTS } from '../../../engine/src/api'
import type { FromTo } from './code-editor'
import type { ReadCode } from './templates'

/** The string node if it is the first argument of onInput(...) */
export const inputKeyArgument = (node: SyntaxNode, read: ReadCode): SyntaxNode | null => {
	if (node.name !== 'String' || node.parent?.name !== 'ArgList' || node.prevSibling?.name !== '(') return null
	const callee = node.parent.prevSibling
	return callee && read(callee.from, callee.to) === 'onInput' ? node : null
}

const simpleEscapes = new Map<string, string>([
	['n', '\n'], ['r', '\r'], ['t', '\t'], ['b', '\b'], ['f', '\f'], ['v', '\v'], ['0', '\0']
])

/** Decodes JavaScript string escapes so onInput('\u0077') is treated like onInput('w'). */
export const decodeString = (text: string): string => {
	let out = ''
	for (let i = 0; i < text.length; i++) {
		const char = text[i]!
		if (char !== '\\') {
			out += char
			continue
		}
		const next = text[++i]
		if (next === undefined) break
		if (next === '\n') continue
		if (next === '\r') {
			if (text[i + 1] === '\n') i++
			continue
		}
		if (next === 'x' && /^[0-9a-fA-F]{2}$/.test(text.slice(i + 1, i + 3))) {
			out += String.fromCharCode(parseInt(text.slice(i + 1, i + 3), 16))
			i += 2
		} else if (next === 'u') {
			if (text[i + 1] === '{') {
				const end = text.indexOf('}', i + 2)
				const code = end > i + 2 ? parseInt(text.slice(i + 2, end), 16) : NaN
				if (!Number.isNaN(code) && code >= 0 && code <= 0x10ffff) {
					out += String.fromCodePoint(code)
					i = end
				} else {
					out += 'u'
				}
			} else {
				const hex = text.slice(i + 1, i + 5)
				if (/^[0-9a-fA-F]{4}$/.test(hex)) {
					out += String.fromCharCode(parseInt(hex, 16))
					i += 4
				} else {
					out += 'u'
				}
			}
		} else {
			const escaped = simpleEscapes.get(next)
			out += escaped ?? next
		}
	}
	return out
}

export const inputKeyProblems = (tree: Tree, read: ReadCode): (FromTo & { message: string })[] => {
	const found: (FromTo & { message: string })[] = []
	tree.iterate({
		enter(node) {
			if (node.name !== 'String' || !inputKeyArgument(node.node, read)) return
			const key = decodeString(read(node.from + 1, node.to - 1))
			if ((VALID_INPUTS as readonly string[]).includes(key)) return
			found.push({
				from: node.from,
				to: node.to,
				message: `Sprig has no "${key}" button. Use one of: ${VALID_INPUTS.join(', ')}.`
			})
		}
	})
	return found
}
