import type { EditorView } from '@codemirror/view'

interface WhitespaceChange {
	from: number
	to: number
	insert: string
}

const whitespaceEnd = (text: string, start: number) => {
	let end = start
	while (end < text.length && /\s/.test(text[end]!)) end++
	return end
}

/**
 * Describes a reformat as edits to whitespace only, so the cursor, folds and
 * collaborators' cursors stay put. Returns null if anything else changed.
 */
export const whitespaceChanges = (before: string, after: string): WhitespaceChange[] | null => {
	const changes: WhitespaceChange[] = []
	let i = 0, j = 0
	while (true) {
		const iEnd = whitespaceEnd(before, i)
		const jEnd = whitespaceEnd(after, j)
		const insert = after.slice(j, jEnd)
		if (before.slice(i, iEnd) !== insert) changes.push({ from: i, to: iEnd, insert })
		if (iEnd === before.length || jEnd === after.length)
			return iEnd === before.length && jEnd === after.length ? changes : null
		if (before[iEnd] !== after[jEnd]) return null
		i = iEnd + 1
		j = jEnd + 1
	}
}

export const formatCode = async (code: string): Promise<string> => {
	const { default: beautifier } = await import('js-beautify')
	return beautifier.js_beautify(code, {
		indent_size: 2,
		brace_style: 'collapse,preserve-inline' as any
	})
}

export const formatDocument = async (view: EditorView): Promise<void> => {
	const { doc } = view.state
	const before = doc.toString()
	const after = await formatCode(before)
	if (view.state.doc !== doc || before === after) return

	view.dispatch({
		changes: whitespaceChanges(before, after) ?? { from: 0, to: before.length, insert: after },
		userEvent: 'input.format',
		scrollIntoView: true
	})
}
