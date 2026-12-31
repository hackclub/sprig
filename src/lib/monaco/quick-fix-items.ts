import type { Tree } from '@lezer/common'
import { VALID_INPUTS } from '../../../engine/src/api'
import { inputKeyProblems } from '../editor/input-keys'
import { closeTemplates } from '../editor/open-templates'

export interface QuickFix {
	title: string
	from: number
	to: number
	text: string
	isPreferred?: boolean
}

const overlaps = (aFrom: number, aTo: number, bFrom: number, bTo: number) => aFrom <= bTo && bFrom <= aTo

/** Finds safe, deterministic quick fixes overlapping a range of code */
export const findQuickFixes = (code: string, tree: Tree, from: number, to: number): QuickFix[] => {
	const fixes: QuickFix[] = []
	for (const template of closeTemplates(code).open) {
		if (!overlaps(template.from, template.to, from, to)) continue
		fixes.push({
			title: `Close this ${template.kind} with \``,
			from: template.insertAt,
			to: template.insertAt,
			text: '`',
			isPreferred: true
		})
	}

	const read = (start: number, end: number) => code.slice(start, end)
	for (const problem of inputKeyProblems(tree, read)) {
		if (!overlaps(problem.from, problem.to, from, to)) continue
		const quote = code[problem.from] === "'" ? "'" : '"'
		for (const key of VALID_INPUTS) {
			fixes.push({
				title: `Use button ${quote}${key}${quote}`,
				from: problem.from,
				to: problem.to,
				text: `${quote}${key}${quote}`
			})
		}
	}
	return fixes
}
