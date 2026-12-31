/** Turns CodeMirror's ${name} placeholders into numbered ones Monaco uses, without colliding with explicit numbers. */
export const toMonacoSnippet = (snippet: string): string => {
	const used = new Set<number>()
	for (const match of snippet.matchAll(/\$\{(\d+)(?::[^}]*)?\}/g)) used.add(Number(match[1]))
	const assigned = new Map<string, number>()
	let next = 1
	const nextUnused = () => {
		while (used.has(next)) next++
		used.add(next)
		return next++
	}
	return snippet.replace(/\$\{(\d+)(?::[^}]*)?\}|\$\{(\w*)\}/g, (match, number: string | undefined, name: string | undefined) => {
		if (number !== undefined) return match
		if (!name) return '$0'
		let field = assigned.get(name)
		if (field === undefined) {
			field = nextUnused()
			assigned.set(name, field)
		}
		return `\${${field}:${name}}`
	})
}
