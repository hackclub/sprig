const kinds = /(?:^|[^\w$.])(map|bitmap|tune|color)\s*$/
// The next template's start inside a template: its ` was taken for the missing one
const nextTemplate = /(^|[\s,([=:{;])(?:map|bitmap|tune|color)\s*$/
const tokens = /\/\/.*|\/\*[^]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`/g
const rowBody = /^[ \t]*([^\s`;(){}[\]=,"']*)$/
const tuneRowBody = /^[ \t]*([\d.]+(?:[ \t]*:[^\n;()[\]=]*)?,?)$/

const splitRow = (line: string, trailing: RegExp): [text: string | undefined, after: string] => {
	let end = line.length
	while (end > 0 && trailing.test(line[end - 1]!)) end--
	return [line.slice(0, end), line.slice(end)]
}

const matchRow = (line: string, kind: string): [text: string | undefined, after: string] => {
	const [head, after] = splitRow(line, kind === 'tune' ? /[;)\]}\s]/ : /[,;)\]}\s]/)
	return [head!.match(kind === 'tune' ? tuneRowBody : rowBody)?.[1], after]
}

export interface OpenTemplate {
	/** From the start of the name to the end of what's in it on that line */
	from: number
	to: number
	/** Where a closing ` belongs */
	insertAt: number
	kind: string
}

const swallowsCode = (content: string): boolean => {
	const start = content.match(nextTemplate)
	// "map" on a line of its own could also be a row of a map
	return !!start && (/[ \t,([=:{;]/.test(start[1]!) || /[;(),=]/.test(content))
}

/** Where the rows stop and code takes over */
const contentEnd = (code: string, from: number, kind: string): number => {
	if (kind === 'color') return from + (/[^\s`;(){}[\],]/.test(code[from] ?? '') ? 1 : 0)
	let end = from
	let lineStart = from
	for (const line of code.slice(from).split('\n')) {
		const [text, after] = matchRow(line, kind)
		if (text) end = lineStart + line.indexOf(text) + text.length
		else if (lineStart !== from || line.trim()) break
		if (after.trim()) break
		lineStart += line.length + 1
	}
	return end
}

/**
 * Without its closing `, a sprite or map swallows the code after it and hides every mistake in there.
 * This finds those and closes them where their rows end. The code keeps its length, so positions in it stay right.
 */
export const closeTemplates = (code: string): { code: string, open: OpenTemplate[] } => {
	const open: OpenTemplate[] = []
	const replace = (at: number, text: string) => { code = code.slice(0, at) + text + code.slice(at + 1) }
	tokens.lastIndex = 0
	for (let match = tokens.exec(code); match; match = tokens.exec(code)) {
		if (match[0] !== '`') continue
		const from = match.index + 1
		let end = from
		while (end < code.length && code[end] !== '`') end += code[end] === '\\' ? 2 : 1
		const kind = code.slice(Math.max(0, from - 21), from - 1).match(kinds)?.[1]
		if (!kind || (end < code.length && !swallowsCode(code.slice(from, end)))) {
			tokens.lastIndex = end + 1
			continue
		}
		const last = contentEnd(code, from, kind)
		const lineLength = code.slice(from, last).indexOf('\n')
		open.push({ from: code.lastIndexOf(kind, from), to: lineLength < 0 ? last : from + lineLength, insertAt: last, kind })
		if (last === from) replace(from - 1, ' ')
		else replace(last - 1, '`')
		tokens.lastIndex = last
	}
	return { code, open }
}

export const openTemplateMessage = ({ kind }: OpenTemplate): string => `This ${kind} never ends. Add a \` after it.`
