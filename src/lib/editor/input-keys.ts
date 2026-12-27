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

export const inputKeyProblems = (tree: Tree, read: ReadCode): (FromTo & { message: string })[] => {
	const found: (FromTo & { message: string })[] = []
	tree.iterate({
		enter(node) {
			if (node.name !== 'String' || !inputKeyArgument(node.node, read)) return
			const key = read(node.from + 1, node.to - 1)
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
