import { foldedRanges, foldEffect, forceParsing } from '@codemirror/language'
import { EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import { isFoldable } from '../editor/templates'
import { templateRanges } from './widgets'

/**
 * Replacing the whole contents of a fold (which is what the sprite, map and tune
 * editors do) would normally drop it, so fold the replacement in the same transaction.
 */
export const keepReplacedFolds = EditorState.transactionExtender.of(transaction => {
	if (!transaction.docChanged) return null
	const folded = foldedRanges(transaction.startState)
	const effects: ReturnType<typeof foldEffect.of>[] = []
	transaction.changes.iterChanges((fromA, toA, fromB, toB) => {
		if (fromA === toA || fromB === toB) return
		folded.between(fromA, toA, (from, to) => {
			if (from === fromA && to === toA) effects.push(foldEffect.of({ from: fromB, to: toB }))
		})
	})
	return effects.length ? { effects } : null
})

export const foldAllTemplates = (view: EditorView): void => {
	forceParsing(view, view.state.doc.length, 500)
	const effects = templateRanges(view.state)
		.filter(isFoldable)
		.map(({ from, to }) => foldEffect.of({ from, to }))
	if (effects.length) view.dispatch({ effects })
}
