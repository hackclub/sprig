/** Turns CodeMirror's ${name} placeholders into the numbered ones Monaco uses. */
export const toMonacoSnippet = (snippet: string): string => {
	const names: string[] = []
	return snippet.replace(/\$\{(\w*)\}/g, (_, name: string) => {
		if (!name) return '$0'
		if (!names.includes(name)) names.push(name)
		return `\${${names.indexOf(name) + 1}:${name}}`
	})
}
