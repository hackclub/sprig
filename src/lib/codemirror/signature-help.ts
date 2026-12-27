import { syntaxTree } from '@codemirror/language'
import { type EditorState, Prec, StateEffect, StateField, type Transaction } from '@codemirror/state'
import { keymap, showTooltip, type Tooltip } from '@codemirror/view'
import { type SprigApiEntry, sprigApiByName } from '../editor/sprig-api'

interface ActiveCall {
	entry: SprigApiEntry
	pos: number
	/** Which parameter the cursor is at */
	index: number
}

/** Splits "addText(text, { x, y })" into its parameters, leaving nested commas alone. */
export const signatureParameters = (signature: string): string[] => {
	const parameters: string[] = []
	let depth = 0, current = ''
	for (const char of signature.slice(signature.indexOf('(') + 1, signature.lastIndexOf(')'))) {
		if ('([{'.includes(char)) depth++
		if (')]}'.includes(char)) depth--
		if (char === ',' && !depth) {
			parameters.push(current.trim())
			current = ''
		} else current += char
	}
	return current.trim() ? [...parameters, current.trim()] : parameters
}

export const activeCall = (state: EditorState): ActiveCall | null => {
	const { head, empty } = state.selection.main
	if (!empty) return null
	for (let node = syntaxTree(state).resolveInner(head, -1); node.parent; node = node.parent) {
		if (node.name === 'Block') return null // Inside a callback's body
		if (node.name !== 'ArgList' || head <= node.from || (head >= node.to && node.lastChild?.name === ')')) continue

		const callee = node.prevSibling
		const entry = callee?.name === 'VariableName' && sprigApiByName.get(state.sliceDoc(callee.from, callee.to))
		if (!entry || entry.kind !== 'function') return null
		const index = node.getChildren(',').filter(comma => comma.to <= head).length
		return { entry, pos: callee!.from, index }
	}
	return null
}

const createTooltip = ({ entry, pos, index }: ActiveCall): Tooltip => ({
	pos,
	above: true,
	create() {
		const dom = document.createElement('div')
		dom.className = 'cm-sprig-hover'
		const code = dom.appendChild(document.createElement('code'))
		const parameters = signatureParameters(entry.signature)
		code.append(`${entry.name}(`)
		parameters.forEach((parameter, i) => {
			if (i) code.append(', ')
			// A ...rest parameter takes everything after it
			const active = i === index || (i === parameters.length - 1 && index > i && parameter.startsWith('...'))
			code.appendChild(document.createElement(active ? 'b' : 'span')).textContent = parameter
		})
		code.append(')')
		dom.appendChild(document.createElement('div')).textContent = entry.description
		return { dom }
	}
})

const close = StateEffect.define()

const startsCall = (transaction: Transaction): boolean => {
	if (transaction.isUserEvent('input.complete')) return true
	if (!transaction.isUserEvent('input.type')) return false
	let typed = ''
	transaction.changes.iterChanges((_fromA, _toA, _fromB, _toB, inserted) => { typed += inserted.toString() })
	return /^[(,]/.test(typed)
}

const signatureField = StateField.define<{ call: ActiveCall, tooltip: Tooltip } | null>({
	create: () => null,
	update(value, transaction) {
		if (transaction.effects.some(effect => effect.is(close))) return null
		if (!transaction.docChanged && !transaction.selection) return value
		if (!value && !startsCall(transaction)) return null
		const call = activeCall(transaction.state)
		if (!call) return null
		const unchanged = value && value.call.entry === call.entry && value.call.pos === call.pos && value.call.index === call.index
		return unchanged ? value : { call, tooltip: createTooltip(call) }
	},
	provide: field => showTooltip.from(field, value => value?.tooltip ?? null)
})

export const signatureHelp = [
	signatureField,
	Prec.high(keymap.of([{
		key: 'Escape',
		run(view) {
			if (!view.state.field(signatureField)) return false
			view.dispatch({ effects: close.of(null) })
			return true
		}
	}]))
]
