import { languages, Range } from 'monaco-editor/editor'
import { parseModel } from './parse'
import { findQuickFixes } from './quick-fix-items'
import { isOversizedSource } from '../utils/github-raw'

/** Adds Ctrl/Cmd+. lightbulb fixes for Sprig mistakes */
export const registerQuickFixes = () => languages.registerCodeActionProvider('javascript', {
	provideCodeActions(model, range) {
		const value = model.getValue()
		if (isOversizedSource(value)) return { actions: [], dispose: () => {} }
		const from = model.getOffsetAt(range.getStartPosition())
		const to = model.getOffsetAt(range.getEndPosition())
		const { tree } = parseModel(model)
		const actions: languages.CodeAction[] = findQuickFixes(value, tree, from, to).map(fix => ({
			title: fix.title,
			kind: 'quickfix',
			isPreferred: !!fix.isPreferred,
			edit: {
				edits: [{
					resource: model.uri,
					versionId: model.getVersionId(),
					textEdit: {
						range: Range.fromPositions(model.getPositionAt(fix.from), model.getPositionAt(fix.to)),
						text: fix.text
					}
				}]
			}
		}))
		return { actions, dispose: () => {} }
	}
}, { providedCodeActionKinds: ['quickfix'] })
