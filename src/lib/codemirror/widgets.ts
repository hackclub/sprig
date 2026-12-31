import { EditorView, Decoration } from '@codemirror/view'
import { type EditorState, StateField, type Range } from '@codemirror/state'
import { syntaxTree, foldService } from '@codemirror/language'
import { palette } from '../../../engine/src/base'
import { makeWidget } from './util'
import OpenButton from '../../components/codemirror-widgets/open-button'
import Swatch from '../../components/codemirror-widgets/swatch'
import { findTemplates, isFoldable, type TemplateRange } from '../editor/templates'
import type { EditorKind } from '../state'

const OpenButtonWidget = makeWidget<{ kind: EditorKind, text: string }>(OpenButton)
const SwatchWidget = makeWidget(Swatch)

// editor state -> state field value (set of decorations and template ranges)
function makeValue(state: EditorState) {
	const templates = findTemplates(syntaxTree(state), (from, to) => state.sliceDoc(from, to))
	const widgets: Range<Decoration>[] = templates.flatMap(({ kind, nameFrom, nameTo, from, to }) => {
		const text = state.sliceDoc(from, to)
		const button = Decoration.replace({ widget: new OpenButtonWidget({ kind, text }) }).range(nameFrom, nameTo)
		const color = kind === 'palette' && palette.find(([ key ]) => key === text)
		return color
			? [button, Decoration.widget({ widget: new SwatchWidget({ rgba: color[1] }), side: 1 }).range(from)]
			: [button]
	})
	return { decorations: Decoration.set(widgets), templates }
}

const templateWidgets = StateField.define({
	create: (state) => makeValue(state),
	update: (value, { docChanged, startState, state }) =>
		docChanged || syntaxTree(startState) !== syntaxTree(state) ? makeValue(state) : value,
	provide: (field) => [
		EditorView.decorations.from(field, value => value.decorations),
		foldService.from(field, value => (_, lineStart, lineEnd) => (
			value.templates.find(template => isFoldable(template) && template.from >= lineStart && template.from <= lineEnd) ?? null
		))
	]
})

export const templateRanges = (state: EditorState): TemplateRange[] => state.field(templateWidgets, false)?.templates ?? []

export default templateWidgets
