import { editor, type IDisposable, MarkerSeverity } from 'monaco-editor/editor'
import { inputKeyProblems } from '../editor/input-keys'
import { closeTemplates, openTemplateMessage } from '../editor/open-templates'
import { errorLog, type NormalizedError, problems } from '../state'
import { isSyntaxProblem, isUsefulProblem, type NameProblem } from './name-problems'
import { parseModel } from './parse'
import { languageService } from './worker'
import { maxSprigSourceBytes } from '../utils/github-raw'

const lintDelay = 400

const markerAt = (model: editor.ITextModel, from: number, to: number, severity: MarkerSeverity, message: string): editor.IMarkerData => {
	const start = model.getPositionAt(from)
	const end = model.getPositionAt(to)
	return { startLineNumber: start.lineNumber, startColumn: start.column, endLineNumber: end.lineNumber, endColumn: end.column, severity, message }
}

const syntaxMarkers = async (model: editor.ITextModel): Promise<editor.IMarkerData[]> => {
	// Babel is only needed here, so it loads after everything else
	const { checkSyntax } = await import('../engine/syntax-check')
	const problem = !model.isDisposed() && checkSyntax(model.getValue())
	if (!problem) return []
	const lineNumber = Math.max(1, Math.min(model.getLineCount(), problem.line))
	const word = model.getWordAtPosition({ lineNumber, column: problem.column + 1 })
	const maxColumn = model.getLineMaxColumn(lineNumber)
	const startColumn = Math.min(problem.column + 1, Math.max(1, maxColumn - 1))
	return [{
		startLineNumber: lineNumber,
		startColumn,
		endLineNumber: lineNumber,
		endColumn: Math.max(startColumn + 1, word?.endColumn ?? 0),
		severity: MarkerSeverity.Error,
		message: problem.message
	}]
}

/** Babel stops at the first mistake, so with broken code TypeScript finds the others */
const typescriptMarkers = async (model: editor.ITextModel, syntax: editor.IMarkerData[]): Promise<editor.IMarkerData[]> => {
	const service = await languageService(model.uri)
	if (model.isDisposed()) return []
	const uri = model.uri.toString()
	const [broken, names]: [NameProblem[], NameProblem[]] = await Promise.all([
		syntax.length ? service.getSyntacticDiagnostics(uri) : [],
		service.getSemanticDiagnostics(uri)
	])
	if (model.isDisposed()) return []
	const toMarkers = (found: NameProblem[], severity: MarkerSeverity) => found.map(({ start = 0, length = 1, messageText }) =>
		markerAt(model, start, start + length, severity, typeof messageText === 'string' ? messageText : messageText.messageText))
	// One mistake can cause several complaints on its line. The first is the one that matters.
	const onNewLines = (markers: editor.IMarkerData[], earlier: editor.IMarkerData[]) =>
		markers.filter(marker => !earlier.some(({ startLineNumber }) => startLineNumber === marker.startLineNumber))

	const moreSyntax = toMarkers(broken.filter(isSyntaxProblem), MarkerSeverity.Error)
		.filter((marker, i, all) => onNewLines([marker], [...syntax, ...all.slice(0, i)]).length)
	return [...moreSyntax, ...onNewLines(toMarkers(names.filter(isUsefulProblem), MarkerSeverity.Warning), [...syntax, ...moreSyntax])]
}

const runtimeMarkers = (model: editor.ITextModel, errors: NormalizedError[]): editor.IMarkerData[] => errors.flatMap(({ line, description }) =>
	line && line >= 1 && line <= model.getLineCount()
		? [{
			startLineNumber: line,
			startColumn: model.getLineFirstNonWhitespaceColumn(line) || 1,
			endLineNumber: line,
			endColumn: model.getLineMaxColumn(line),
			severity: MarkerSeverity.Error,
			message: description.split('\n')[0]!
		}]
		: [])

export const showProblems = (model: editor.ITextModel): IDisposable => {
	let timeout: ReturnType<typeof setTimeout>

	const lint = async () => {
		const version = model.getVersionId()
		const isCurrent = () => !model.isDisposed() && model.getVersionId() === version
		const source = model.getValue()
		if (new TextEncoder().encode(source).byteLength > maxSprigSourceBytes) {
			editor.setModelMarkers(model, 'sprig', [markerAt(model, 0, 1, MarkerSeverity.Error, 'This game is too large to check (maximum 2 MB).')])
			return
		}
		const { code, open } = closeTemplates(source)
		const unclosed = open.map(template => markerAt(model, template.from, template.to, MarkerSeverity.Error, openTemplateMessage(template)))
		// Positions are the same in both, so whatever is wrong in the copy can be shown in the real code
		// JavaScript, so TypeScript still checks the closed copy. Positions match the real code.
		const checked = open.length ? editor.createModel(code, 'javascript') : model
		try {
			const syntax = [...unclosed, ...await syntaxMarkers(checked)]
			if (!isCurrent()) return
			const { tree, read } = parseModel(checked)
			const keys = inputKeyProblems(tree, read).map(({ from, to, message }) => markerAt(model, from, to, MarkerSeverity.Warning, message))
			editor.setModelMarkers(model, 'sprig', [...syntax, ...keys])
			const others = await typescriptMarkers(checked, syntax).catch(error => {
				console.error('Could not check the code with TypeScript', error)
				return []
			})
			if (isCurrent()) editor.setModelMarkers(model, 'sprig', [...syntax, ...keys, ...others])
		} finally {
			if (checked !== model) checked.dispose()
		}
	}
	const lintSoon = () => {
		clearTimeout(timeout)
		timeout = setTimeout(lint, lintDelay)
	}

	lintSoon()
	const onChange = model.onDidChangeContent(lintSoon)
	const onMarkers = editor.onDidChangeMarkers(() => {
		problems.value = editor.getModelMarkers({ resource: model.uri })
			.filter(({ severity }) => severity >= MarkerSeverity.Warning)
			.map(({ message, severity, startLineNumber, startColumn }) => ({
				message,
				severity: severity === MarkerSeverity.Error ? 'error' as const : 'warning' as const,
				line: startLineNumber,
				column: startColumn
			}))
			.sort((a, b) => a.line - b.line || a.column - b.column)
	})
	const stopRuntime = errorLog.subscribe(errors => editor.setModelMarkers(model, 'game', runtimeMarkers(model, errors)))

	return {
		dispose() {
			clearTimeout(timeout)
			stopRuntime()
			onChange.dispose()
			onMarkers.dispose()
		}
	}
}
