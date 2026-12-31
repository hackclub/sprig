import { languages, Range } from 'monaco-editor/editor'
import { type SprigApiEntry, sprigApi } from '../editor/sprig-api'
import { toMonacoSnippet } from './snippets'
import { languageService } from './worker'

const { CompletionItemKind, CompletionItemInsertTextRule } = languages

const kinds: Record<string, languages.CompletionItemKind> = {
	'keyword': CompletionItemKind.Keyword,
	'function': CompletionItemKind.Function,
	'local function': CompletionItemKind.Function,
	'method': CompletionItemKind.Method,
	'property': CompletionItemKind.Property,
	'getter': CompletionItemKind.Property,
	'const': CompletionItemKind.Constant,
	'class': CompletionItemKind.Class,
	'string': CompletionItemKind.EnumMember,
	'var': CompletionItemKind.Variable,
	'let': CompletionItemKind.Variable,
	'parameter': CompletionItemKind.Variable
}

type WithoutRange = Omit<languages.CompletionItem, 'range'>

const sprigItem = ({ name, signature, description, snippet, kind }: SprigApiEntry): WithoutRange => ({
	label: { label: name, detail: signature.slice(name.length) },
	kind: kind === 'template' ? CompletionItemKind.Snippet : CompletionItemKind.Function,
	insertText: toMonacoSnippet(snippet),
	insertTextRules: CompletionItemInsertTextRule.InsertAsSnippet,
	documentation: description,
	sortText: '12'
})
const sprigItems = new Map(sprigApi.map(entry => [entry.name, sprigItem(entry)]))

interface TypeScriptItem extends languages.CompletionItem {
	source: Parameters<typeof languageService>[0]
	offset: number
}

const text = (parts: { text: string }[] | undefined) => parts?.map(part => part.text).join('') ?? ''

/** TypeScript's suggestions, with ready-to-fill-in calls for everything Sprig provides */
export const registerCompletions = () => languages.registerCompletionItemProvider('javascript', {
	triggerCharacters: ['.', '"', "'"],
	async provideCompletionItems(model, position, context) {
		const offset = model.getOffsetAt(position)
		const service = await languageService(model.uri)
		if (model.isDisposed()) return null
		const info = await service.getCompletionsAtPosition(model.uri.toString(), offset)
		if (!info || model.isDisposed()) return null

		const inString = info.entries.some((entry: { kind: string }) => entry.kind === 'string')
		if ((context.triggerCharacter === '"' || context.triggerCharacter === "'") && !inString) return null

		const word = model.getWordUntilPosition(position)
		const wordRange = new Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn)
		const suggestions = info.entries.map((entry: { name: string, kind: string, sortText: string, replacementSpan?: { start: number, length: number } }) => {
			const span = entry.replacementSpan
			const range = span
				? Range.fromPositions(model.getPositionAt(span.start), model.getPositionAt(span.start + span.length))
				: wordRange
			const sprig = !info.isMemberCompletion && entry.kind === 'function' && sprigItems.get(entry.name)
			if (sprig) return { ...sprig, range }
			return {
				label: entry.name,
				kind: kinds[entry.kind] ?? CompletionItemKind.Property,
				insertText: entry.name,
				// Keywords before globals, so typing "cons" offers const before console
				sortText: entry.kind === 'keyword' ? '13' : entry.sortText,
				range,
				source: model.uri,
				offset
			}
		})
		return { suggestions }
	},
	async resolveCompletionItem(item) {
		const { source, offset } = item as TypeScriptItem
		if (!source) return item
		const service = await languageService(source)
		const details = await service.getCompletionEntryDetails(source.toString(), offset, item.label as string)
		return details ? { ...item, detail: text(details.displayParts), documentation: text(details.documentation) } : item
	}
})
