import { EditorState } from '@codemirror/state'
import { getSearchQuery, highlightSelectionMatches, search, setSearchQuery } from '@codemirror/search'
import widgets from './widgets'
import { effect, signal } from '@preact/signals'
import { h, render } from 'preact'
import { bracketMatching, foldGutter, indentOnInput, indentUnit } from '@codemirror/language'
import { history } from '@codemirror/commands'
import { autocompletion, closeBrackets } from '@codemirror/autocomplete'
import { javascript } from '@codemirror/lang-javascript'
import SearchBox from '../../components/search-box'
import { EditorView, keymap, lineNumbers, highlightActiveLineGutter, highlightSpecialChars, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightActiveLine, runScopeHandlers } from '@codemirror/view'
import { cursorInfo, theme } from '../state'
import { isOversizedSource } from '../utils/github-raw'
import { sprigCompletions, sprigHover } from './completions'
import { foldMarker, suggestionIcon } from './icons'
import { indentGuides } from './indent-guides'
import { signatureHelp } from './signature-help'
import { keepReplacedFolds } from './folds'
import { sprigKeymap } from './keymap'
import { sprigLint } from './lint'
import { trackOpenTemplate } from './open-template'
import { themeCompartment, themeExtension } from './theme'

const maxCountedMatches = 9999

const reportCursor = EditorView.updateListener.of(({ state, selectionSet, docChanged }) => {
	if (!selectionSet && !docChanged) return
	const { main, ranges } = state.selection
	const line = state.doc.lineAt(main.head)
	cursorInfo.value = {
		line: line.number,
		column: main.head - line.from + 1,
		selected: ranges.reduce((total, range) => total + range.to - range.from, 0),
		cursors: ranges.length
	}
})

export const initialExtensions = (onDocChange: () => void, onRunShortcut: () => void, yCollab?: any) => ([
	themeCompartment.of(themeExtension(theme.peek())),
	EditorView.contentAttributes.of({ 'aria-label': 'Game code' }),
	sprigLint,
	lineNumbers(),
	highlightActiveLineGutter(),
	highlightSpecialChars(),
	yCollab ? [] : history(),
	foldGutter({ markerDOM: foldMarker }),
	keepReplacedFolds,
	drawSelection(),
	dropCursor(),
	EditorState.allowMultipleSelections.of(true),
	EditorView.clickAddsSelectionRange.of(event => event.altKey || event.metaKey || event.ctrlKey),
	indentOnInput(),
	bracketMatching(),
	closeBrackets(),
	autocompletion({ icons: false, addToOptions: [{ render: suggestionIcon, position: 20 }] }),
	sprigCompletions,
	sprigHover,
	signatureHelp,
	indentGuides,
	rectangularSelection(),
	crosshairCursor(),
	highlightActiveLine(),
	highlightSelectionMatches(),
	search({
		top: true,
		createPanel(view) {
			const dom = document.createElement('div')
			const query = signal(getSearchQuery(view.state))
			const cursor = signal({ index: 0, count: 0 })

			const countMatches = (state: EditorState) => {
				let [index, count] = [0, 0]
				if (query.peek().valid) {
					const { from, to } = state.selection.main
					const iter = query.peek().getCursor(state)
					for (let item = iter.next(); !item.done && count < maxCountedMatches; item = iter.next()) {
						count++
						if (item.value.from <= from && item.value.to >= to) index = count
					}
				}
				cursor.value = { index, count }
			}
			countMatches(view.state)

			// The query can also change from inside an update (e.g. Mod-F with text selected),
			// where dispatching again would throw
			const stopSyncing = effect(() => {
				if (!query.value.eq(getSearchQuery(view.state)))
					view.dispatch({ effects: setSearchQuery.of(query.value) })
			})

			dom.addEventListener('keydown', event => {
				if (runScopeHandlers(view, event, 'search-panel')) event.preventDefault()
			})

			render(h(SearchBox, {
				query,
				cursor,
				runCommand(command) { command(view) }
			}), dom)

			return {
				dom,
				update(update) {
					const next = getSearchQuery(update.state)
					const queryChanged = !next.eq(query.peek())
					if (queryChanged) query.value = next
					if (queryChanged || update.docChanged || update.selectionSet || update.transactions.some(tr => tr.effects.some(e => e.is(setSearchQuery))))
						countMatches(update.state)
				},
				destroy() {
					stopSyncing()
					render(null, dom)
				}
			}
		}
	}),
	keymap.of(sprigKeymap(onRunShortcut, !!yCollab)),
	indentUnit.of('  '),
	javascript(),
	EditorView.updateListener.of(update => { if (update.docChanged) onDocChange() }),
	reportCursor,
	trackOpenTemplate,
	widgets,
	yCollab ? yCollab : []
]
)

export function createEditorState(initialCode: string, onDocChange = () => { }, onRunShortcut = () => { }, yCollab?: any): EditorState {
	return EditorState.create({
		doc: initialCode,
		extensions: [
			EditorState.changeFilter.of((transaction) => !isOversizedSource(transaction.newDoc.toString())),
			initialExtensions(onDocChange, onRunShortcut, yCollab)
		]
	})
}
