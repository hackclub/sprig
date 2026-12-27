import { type EditorState, RangeSetBuilder } from '@codemirror/state'
import { Decoration, type DecorationSet, type EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'

const maxLookahead = 50

/** How many guides a line gets. Blank lines continue the block they are in. */
export const guideCount = ({ doc, tabSize }: EditorState, lineNumber: number): number => {
	for (let number = lineNumber; number <= Math.min(doc.lines, lineNumber + maxLookahead); number++) {
		const { text } = doc.line(number)
		const start = text.search(/\S/)
		if (start === -1) continue
		const columns = [...text.slice(0, start)].reduce((total, char) => total + (char === '\t' ? tabSize : 1), 0)
		return Math.ceil(columns / 2)
	}
	return 0
}

const buildGuides = (view: EditorView): DecorationSet => {
	const builder = new RangeSetBuilder<Decoration>()
	for (const { from, to } of view.visibleRanges) {
		for (let pos = from; pos <= to;) {
			const line = view.state.doc.lineAt(pos)
			const count = guideCount(view.state, line.number)
			if (count) builder.add(line.from, line.from, Decoration.line({ class: 'cm-guides', attributes: { style: `--guides: ${count}` } }))
			pos = line.to + 1
		}
	}
	return builder.finish()
}

export const indentGuides = ViewPlugin.fromClass(class {
	decorations: DecorationSet
	constructor(view: EditorView) { this.decorations = buildGuides(view) }
	update(update: ViewUpdate) {
		if (update.docChanged || update.viewportChanged) this.decorations = buildGuides(update.view)
	}
}, { decorations: plugin => plugin.decorations })
