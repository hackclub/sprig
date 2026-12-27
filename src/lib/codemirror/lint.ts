import { type Diagnostic, forEachDiagnostic, linter, lintGutter, setDiagnosticsEffect } from '@codemirror/lint'
import { syntaxTree } from '@codemirror/language'
import { type EditorState, StateEffect, StateField, type Text } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { VALID_INPUTS } from '../../../engine/src/api'
import type { SyntaxProblem } from '../engine/syntax-check'
import { type NormalizedError, type Problem, problems } from '../state'
import { inputKeyArgument } from './completions'

export const setRuntimeErrors = StateEffect.define<NormalizedError[]>()

/** Errors can outlive the lines they point at, so anything outside the document is dropped. */
export const runtimeDiagnostics = (doc: Text, errors: NormalizedError[]): Diagnostic[] => errors.flatMap(error => {
	if (!error.line || error.line < 1 || error.line > doc.lines) return []
	const line = doc.line(error.line)
	const indent = line.text.length - line.text.trimStart().length
	return [{
		from: line.from + indent,
		to: line.to,
		severity: 'error' as const,
		source: 'game',
		message: error.description.split('\n')[0]!
	}]
})

export const syntaxDiagnostic = (doc: Text, problem: SyntaxProblem): Diagnostic => {
	const line = doc.line(Math.max(1, Math.min(doc.lines, problem.line)))
	let from = line.from + Math.max(0, Math.min(line.length, problem.column))
	const word = doc.sliceString(from, line.to).match(/^[\w$]+/)?.[0].length ?? 1
	const to = Math.min(line.to, from + word)
	if (from === to && from > line.from) from--
	return { from, to, severity: 'error', source: 'syntax', message: problem.message }
}

export const inputKeyDiagnostics = (state: EditorState): Diagnostic[] => {
	const diagnostics: Diagnostic[] = []
	syntaxTree(state).iterate({
		enter(node) {
			if (node.name !== 'String' || !inputKeyArgument(node.node, state)) return
			const key = state.sliceDoc(node.from + 1, node.to - 1)
			if ((VALID_INPUTS as readonly string[]).includes(key)) return
			diagnostics.push({
				from: node.from,
				to: node.to,
				severity: 'warning',
				source: 'sprig',
				message: `Sprig has no "${key}" button. Use one of: ${VALID_INPUTS.join(', ')}.`
			})
		}
	})
	return diagnostics
}

// Kept in the document so squiggles follow their code while you fix it
export const runtimeErrorField = StateField.define<Diagnostic[]>({
	create: () => [],
	update(value, transaction) {
		if (transaction.docChanged && value.length) {
			value = value
				.map(item => ({ ...item, from: transaction.changes.mapPos(item.from, 1), to: transaction.changes.mapPos(item.to, -1) }))
				.filter(item => item.from < item.to)
		}
		for (const effect of transaction.effects)
			if (effect.is(setRuntimeErrors)) value = runtimeDiagnostics(transaction.state.doc, effect.value)
		return value
	}
})

const readProblems = (state: EditorState): Problem[] => {
	const found: Problem[] = []
	forEachDiagnostic(state, (diagnostic, from) => found.push({
		message: diagnostic.message,
		severity: diagnostic.severity === 'error' ? 'error' : 'warning',
		line: state.doc.lineAt(from).number
	}))
	return found
}

export const sprigLint = [
	runtimeErrorField,
	lintGutter(),
	linter(async view => {
		const { state } = view
		// Babel is by far the biggest thing the editor needs, so it loads after everything else
		const { checkSyntax } = await import('../engine/syntax-check')
		const problem = checkSyntax(state.doc.toString())
		return [
			...(problem ? [syntaxDiagnostic(state.doc, problem)] : []),
			...inputKeyDiagnostics(state),
			...state.field(runtimeErrorField)
		]
	}, {
		delay: 400,
		needsRefresh: update => update.transactions.some(tr => tr.effects.some(effect => effect.is(setRuntimeErrors)))
	}),
	EditorView.updateListener.of(update => {
		if (update.transactions.some(tr => tr.effects.some(effect => effect.is(setDiagnosticsEffect))))
			problems.value = readProblems(update.state)
	})
]
