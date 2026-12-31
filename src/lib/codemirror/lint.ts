import { type Diagnostic, forEachDiagnostic, linter, lintGutter, setDiagnosticsEffect } from '@codemirror/lint'
import { syntaxTree } from '@codemirror/language'
import { parser } from '@lezer/javascript'
import { type EditorState, StateEffect, StateField, type Text } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { inputKeyProblems } from '../editor/input-keys'
import { closeTemplates, openTemplateMessage } from '../editor/open-templates'
import type { SyntaxProblem } from '../engine/syntax-check'
import { type NormalizedError, type Problem, problems } from '../state'
import { isOversizedSource } from '../utils/github-raw'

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

export const inputKeyDiagnosticsForCode = (code: string): Diagnostic[] =>
	inputKeyProblems(parser.parse(code), (from, to) => code.slice(from, to))
		.map(problem => ({ ...problem, severity: 'warning', source: 'sprig' }))

export const inputKeyDiagnostics = (state: EditorState): Diagnostic[] =>
	inputKeyProblems(syntaxTree(state), (from, to) => state.sliceDoc(from, to))
		.map(problem => ({ ...problem, severity: 'warning', source: 'sprig' }))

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
		line: state.doc.lineAt(from).number,
		column: from - state.doc.lineAt(from).from + 1
	}))
	return found
}

export const sprigLint = [
	runtimeErrorField,
	lintGutter(),
	linter(async view => {
		const { state } = view
		const source = state.doc.toString()
		if (isOversizedSource(source)) return [{
			from: 0,
			to: Math.min(1, state.doc.length),
			severity: 'error' as const,
			source: 'sprig',
			message: 'This game is too large to check (maximum 2 MB).'
		}]
		// Babel is by far the biggest thing the editor needs, so it loads after everything else
		const { checkSyntax } = await import('../engine/syntax-check')
		const { code, open } = closeTemplates(source)
		const problem = checkSyntax(code)
		return [
			...open.map(template => ({ from: template.from, to: template.to, severity: 'error' as const, source: 'syntax', message: openTemplateMessage(template) })),
			...(problem ? [syntaxDiagnostic(state.doc, problem)] : []),
			...inputKeyDiagnosticsForCode(code),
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
