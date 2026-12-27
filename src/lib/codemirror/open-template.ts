import { Annotation, type ChangeDesc, type Text } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import type { FromTo } from '../editor/code-editor'
import { isTemplateIntact, updateOpenTemplate } from '../editor/templates'
import { openEditor } from '../state'

/** Marks edits made by the open sprite/map/tune editor itself */
export const templateEdit = Annotation.define<boolean>()

/** Follows a template's contents through an edit. Null means the template is gone. */
export const mapTemplateRange = (range: FromTo, changes: ChangeDesc, doc: Text): FromTo | null => {
	const mapped = { from: changes.mapPos(range.from, -1), to: changes.mapPos(range.to, 1) }
	return isTemplateIntact(mapped, (from, to) => doc.sliceString(from, to)) ? mapped : null
}

export const trackOpenTemplate = EditorView.updateListener.of(update => {
	const open = openEditor.peek()
	if (!open || !update.docChanged || update.transactions.some(tr => tr.annotation(templateEdit))) return
	const { doc } = update.state
	updateOpenTemplate(mapTemplateRange(open.editRange, update.changes, doc), (from, to) => doc.sliceString(from, to))
})
