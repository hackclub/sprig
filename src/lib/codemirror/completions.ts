import { type Completion, type CompletionContext, type CompletionResult, snippetCompletion } from '@codemirror/autocomplete'
import { javascriptLanguage, scopeCompletionSource } from '@codemirror/lang-javascript'
import { syntaxTree } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'
import { hoverTooltip } from '@codemirror/view'
import type { SyntaxNode } from '@lezer/common'
import { VALID_INPUTS } from '../../../engine/src/api'
import { sprigApi, sprigApiByName, spriteProperties } from './sprig-api'

const globals = { Array, Boolean, Date, JSON, Math, Number, Object, String, console }
const spriteLists = ['getAll', 'getTile', 'tilesWith', 'getGrid']

const apiCompletions: Completion[] = sprigApi.map(entry => snippetCompletion(entry.snippet, {
	label: entry.name,
	detail: entry.signature.slice(entry.name.length),
	info: entry.description,
	type: entry.kind,
	boost: 2
}))

const spriteCompletions: Completion[] = spriteProperties.map(({ name, detail, description }) => ({
	label: name,
	detail,
	info: description,
	type: name === 'remove' ? 'method' : 'property',
	...(name === 'remove' ? { apply: 'remove()' } : {})
}))

const listCompletions: Completion[] = [
	{ label: 'length', type: 'property' },
	...['forEach', 'map', 'filter', 'find', 'some', 'every', 'includes'].map(label => ({ label, type: 'method' }))
]

const noCompletion = new Set([
	'TemplateString', 'LineComment', 'BlockComment', 'RegExp', 'Number',
	'VariableDefinition', 'PropertyDefinition', 'Label'
])

/** The string node if it is the first argument of onInput(...) */
export const inputKeyArgument = (node: SyntaxNode, state: EditorState): SyntaxNode | null => {
	if (node.name !== 'String' || node.parent?.name !== 'ArgList' || node.prevSibling?.name !== '(') return null
	const callee = node.parent.prevSibling
	return callee && state.sliceDoc(callee.from, callee.to) === 'onInput' ? node : null
}

const completeProperty = (node: SyntaxNode, context: CompletionContext, from: number): CompletionResult | null => {
	const member = node.name === 'MemberExpression' ? node : node.parent
	const receiver = member?.name === 'MemberExpression' ? member.firstChild : null
	if (!receiver) return null

	const callee = receiver.name === 'CallExpression' ? receiver.firstChild : null
	const calleeName = callee && context.state.sliceDoc(callee.from, callee.to)
	if (calleeName && spriteLists.includes(calleeName))
		return { from, options: listCompletions, validFor: /^\w*$/ }
	if (calleeName && calleeName !== 'getFirst') return null
	if (receiver.name === 'VariableName' && context.state.sliceDoc(receiver.from, receiver.to) in globals) return null
	return { from, options: spriteCompletions, validFor: /^\w*$/ }
}

export const completeSprig = (context: CompletionContext): CompletionResult | null => {
	const node = syntaxTree(context.state).resolveInner(context.pos, -1)

	if (node.name === 'String') {
		return inputKeyArgument(node, context.state) && {
			from: node.from + 1,
			options: VALID_INPUTS.map(label => ({ label, type: 'constant' })),
			validFor: /^\w?$/
		}
	}
	if (noCompletion.has(node.name)) return null

	const property = context.matchBefore(/\.\w*$/)
	if (property) return completeProperty(node, context, property.from + 1)

	const word = context.matchBefore(/[\w$]+$/)
	if (!word && !context.explicit) return null
	return { from: word?.from ?? context.pos, options: apiCompletions, validFor: /^[\w$]*$/ }
}

const completeGlobals = scopeCompletionSource(globals)

export const sprigCompletions = [
	javascriptLanguage.data.of({ autocomplete: completeSprig }),
	javascriptLanguage.data.of({ autocomplete: async (context: CompletionContext) => {
		const result = await completeGlobals(context)
		// Keywords first, so typing "cons" offers const before console
		return result && { ...result, options: result.options.map(option => ({ ...option, boost: -1 })) }
	} })
]

export const sprigHover = hoverTooltip((view, pos, side) => {
	const node = syntaxTree(view.state).resolveInner(pos, side)
	if (node.name !== 'VariableName') return null
	const entry = sprigApiByName.get(view.state.sliceDoc(node.from, node.to))
	if (!entry) return null

	return {
		pos: node.from,
		end: node.to,
		above: true,
		create() {
			const dom = document.createElement('div')
			dom.className = 'cm-sprig-hover'
			const signature = dom.appendChild(document.createElement('code'))
			signature.textContent = entry.signature
			const description = dom.appendChild(document.createElement('div'))
			description.textContent = entry.description
			return { dom }
		}
	}
})
