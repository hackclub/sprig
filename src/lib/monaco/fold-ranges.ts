export interface LineRange {
	start: number
	end: number
}

/**
 * Foldable blocks by indentation. The contents of the ranges to skip don't start or end
 * blocks, but do belong to the one around them. Lines are numbered from 1.
 */
export const indentRanges = (lines: string[], skip: LineRange[]): LineRange[] => {
	const ranges: LineRange[] = []
	const open: { line: number, indent: number }[] = []
	const skipped = new Set(skip.flatMap(({ start, end }) => Array.from({ length: Math.max(0, end - start) }, (_, i) => start + 1 + i)))
	const skipStarts = new Set(skip.map(({ start }) => start))
	let last = 0

	const close = (indent: number) => {
		while (open.length && open.at(-1)!.indent >= indent) {
			const { line } = open.pop()!
			if (last > line && !skipStarts.has(line)) ranges.push({ start: line, end: last })
		}
	}
	lines.forEach((text, i) => {
		if (!text.trim()) return
		if (!skipped.has(i + 1)) {
			const indent = text.length - text.trimStart().length
			close(indent)
			open.push({ line: i + 1, indent })
		}
		last = i + 1
	})
	close(0)
	return ranges.sort((a, b) => a.start - b.start || b.end - a.end)
}
