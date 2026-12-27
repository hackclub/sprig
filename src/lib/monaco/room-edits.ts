import type * as Y from 'yjs'

export interface OffsetEdit {
	from: number
	to: number
	text: string
}

/** Turns a Yjs change into edits to the text as it was before that change */
export const deltaToEdits = (delta: Y.YTextEvent['delta']): OffsetEdit[] => {
	const edits: OffsetEdit[] = []
	let index = 0
	for (const { retain, insert, delete: deleted } of delta) {
		if (retain) {
			index += retain
			continue
		}
		let edit = edits.at(-1)
		// A replacement arrives as an insert next to a delete, but has to be one edit
		if (edit?.to !== index) {
			edit = { from: index, to: index, text: '' }
			edits.push(edit)
		}
		if (typeof insert === 'string') edit.text += insert
		if (deleted) {
			index += deleted
			edit.to = index
		}
	}
	return edits
}

export interface ContentChange {
	rangeOffset: number
	rangeLength: number
	text: string
}

/** Applies an editor's changes, whose offsets are all from before the first one */
export const applyChanges = (text: Y.Text, changes: readonly ContentChange[], origin: unknown): void => {
	text.doc!.transact(() => {
		for (const change of [...changes].sort((a, b) => b.rangeOffset - a.rangeOffset)) {
			if (change.rangeLength) text.delete(change.rangeOffset, change.rangeLength)
			if (change.text) text.insert(change.rangeOffset, change.text)
		}
	}, origin)
}
