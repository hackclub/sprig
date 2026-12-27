import { Annotation, type ChangeDesc, type Text } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { openEditor } from '../state'
import type { FromTo } from './util'

/** Marks edits made by the open sprite/map/tune editor itself */
export const templateEdit = Annotation.define<boolean>()

/** Follows a template's contents through an edit. Null means the template is gone. */
export const mapTemplateRange = (range: FromTo, changes: ChangeDesc, doc: Text): FromTo | null => {
	const from = changes.mapPos(range.from, -1)
	const to = changes.mapPos(range.to, 1)
	const intact = doc.sliceString(from - 1, from) === '`' && doc.sliceString(to, to + 1) === '`'
	return intact && !doc.sliceString(from, to).includes('`') ? { from, to } : null
}

export const trackOpenTemplate = EditorView.updateListener.of(update => {
	const open = openEditor.peek()
	if (!open || !update.docChanged || update.transactions.some(tr => tr.annotation(templateEdit))) return

	const editRange = mapTemplateRange(open.editRange, update.changes, update.state.doc)
	openEditor.value = editRange && {
		...open,
		editRange,
		text: update.state.sliceDoc(editRange.from, editRange.to),
		revision: (open.revision ?? 0) + 1
	}
})
