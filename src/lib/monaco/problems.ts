import { editor, type IDisposable, MarkerSeverity } from 'monaco-editor/editor'
import { inputKeyProblems } from '../editor/input-keys'
import { errorLog, type NormalizedError, problems } from '../state'
import { type NameProblem, isUsefulProblem } from './name-problems'
import { parseModel } from './parse'
import { languageService } from './worker'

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

const nameMarkers = async (model: editor.ITextModel): Promise<editor.IMarkerData[]> => {
	const service = await languageService(model.uri)
	if (model.isDisposed()) return []
	const found: NameProblem[] = await service.getSemanticDiagnostics(model.uri.toString())
	if (model.isDisposed()) return []
	return found.filter(isUsefulProblem).map(({ start = 0, length = 1, messageText }) =>
		markerAt(model, start, start + length, MarkerSeverity.Warning, typeof messageText === 'string' ? messageText : messageText.messageText))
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
		const syntax = await syntaxMarkers(model)
		if (!isCurrent()) return
		if (syntax.length) return editor.setModelMarkers(model, 'sprig', syntax)

		const { tree, read } = parseModel(model)
		const keys = inputKeyProblems(tree, read).map(({ from, to, message }) => markerAt(model, from, to, MarkerSeverity.Warning, message))
		editor.setModelMarkers(model, 'sprig', keys)
		const names = await nameMarkers(model).catch(error => {
			console.error('Could not check names', error)
			return []
		})
		if (isCurrent()) editor.setModelMarkers(model, 'sprig', [...keys, ...names])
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
			.map(({ message, severity, startLineNumber }) => ({
				message,
				severity: severity === MarkerSeverity.Error ? 'error' as const : 'warning' as const,
				line: startLineNumber
			}))
			.sort((a, b) => a.line - b.line)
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
