import type { languages } from 'monaco-editor/editor'
import { language } from 'monaco-editor/languages/definitions/javascript/javascript'

const controlKeywords = [
	'break', 'case', 'catch', 'continue', 'default', 'do', 'else', 'export', 'finally', 'for', 'from',
	'if', 'import', 'return', 'switch', 'throw', 'try', 'while', 'with', 'yield', 'await'
]

/** Monaco's JavaScript, with the extra colors VS Code has for functions and control flow */
export const gameLanguage: languages.IMonarchLanguage = {
	...language,
	controlKeywords,
	tokenizer: {
		...language.tokenizer,
		common: [
			[/\.\s*(?=[a-zA-Z_$])/, { token: 'delimiter', next: '@member' }],
			[/#?[a-z_$][\w$]*(?=\s*[(`])/, { cases: { '@controlKeywords': 'keyword.control', '@keywords': 'keyword', '@default': 'function' } }],
			[/#?[a-z_$][\w$]*/, { cases: { '@controlKeywords': 'keyword.control', '@keywords': 'keyword', '@default': 'identifier' } }],
			...language.tokenizer.common!
		],
		// Names after a dot are never keywords, as in promise.catch() or map.get()
		member: [
			[/#?[\w$]+(?=\s*[(`])/, 'function', '@pop'],
			[/#?[\w$]+/, 'identifier', '@pop'],
			['', '', '@pop']
		]
	}
}
