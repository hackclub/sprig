import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { type Extension, Compartment } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import type { ThemeType } from '../state'

interface SyntaxColors {
	keyword: string
	control: string
	string: string
	regexp: string
	number: string
	comment: string
	function: string
	variable: string
	type: string
	invalid: string
}

// The colors of VS Code's Light Modern and Dark Modern themes
const lightColors: SyntaxColors = {
	keyword: '#0000ff', control: '#af00db', string: '#a31515', regexp: '#811f3f', number: '#098658',
	comment: '#008000', function: '#795e26', variable: '#001080', type: '#267f99', invalid: '#cd3131'
}
const darkColors: SyntaxColors = {
	keyword: '#569cd6', control: '#c586c0', string: '#ce9178', regexp: '#d16969', number: '#b5cea8',
	comment: '#6a9955', function: '#dcdcaa', variable: '#9cdcfe', type: '#4ec9b0', invalid: '#f44747'
}

const highlighting = (colors: SyntaxColors) => syntaxHighlighting(HighlightStyle.define([
	{ tag: [tags.keyword, tags.bool, tags.null, tags.self, tags.atom, tags.function(tags.punctuation)], color: colors.keyword },
	{ tag: [tags.controlKeyword, tags.moduleKeyword], color: colors.control },
	{ tag: [tags.string, tags.special(tags.string)], color: colors.string },
	{ tag: [tags.regexp, tags.escape], color: colors.regexp },
	{ tag: tags.number, color: colors.number },
	{ tag: tags.comment, color: colors.comment },
	{ tag: [tags.variableName, tags.propertyName, tags.definition(tags.variableName), tags.definition(tags.propertyName)], color: colors.variable },
	{ tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.function(tags.definition(tags.variableName))], color: colors.function },
	{ tag: [tags.className, tags.typeName, tags.definition(tags.className)], color: colors.type },
	{ tag: tags.invalid, color: colors.invalid }
]))

const motion = '@media (prefers-reduced-motion: no-preference)'

const shared = EditorView.theme({
	'&': { backgroundColor: 'var(--bg-editor)', color: 'var(--fg-editor)' },
	'&.cm-focused': { outline: 'none' },
	'.cm-scroller': { lineHeight: '1.5' },
	'.cm-content': { paddingTop: '4px', paddingBottom: '40vh' },

	'.cm-gutters': { backgroundColor: 'var(--bg-editor)', color: 'var(--line-number)', border: 'none' },
	'.cm-lineNumbers .cm-gutterElement': { minWidth: '36px', paddingRight: '6px' },
	'.cm-activeLine': { backgroundColor: 'transparent', boxShadow: 'inset 0 1px var(--active-line), inset 0 -1px var(--active-line)' },
	'.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--fg-editor)' },
	'.cm-foldGutter .cm-gutterElement': { display: 'flex', alignItems: 'center', cursor: 'pointer' },
	'.cm-fold-open': { opacity: '0' },
	'.cm-gutters:hover .cm-fold-open': { opacity: '1' },
	'.cm-foldGutter svg': { display: 'block', width: '16px', height: '16px' },
	'.cm-foldPlaceholder': { cursor: 'pointer', padding: '0 4px', color: 'inherit', background: 'var(--hover)', border: 'none', borderRadius: '3px' },
	'.cm-guides': {
		backgroundImage: 'repeating-linear-gradient(to right, var(--indent-guide) 0 1px, transparent 1px 2ch)',
		backgroundSize: 'calc(var(--guides) * 2ch) 100%',
		backgroundRepeat: 'no-repeat',
		backgroundOrigin: 'content-box'
	},

	'.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid var(--caret)' },
	'&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { background: 'var(--selection)' },
	'.cm-selectionMatch': { backgroundColor: 'var(--selection-match)' },
	'&.cm-focused .cm-matchingBracket, .cm-matchingBracket': { backgroundColor: 'transparent', outline: '1px solid var(--line-number)' },
	'.cm-searchMatch': { backgroundColor: '#ea5c0055', borderRadius: '2px' },
	'.cm-searchMatch-selected': { backgroundColor: '#ea5c00a0' },

	'.cm-tooltip': {
		fontFamily: 'var(--font-text)', fontSize: '0.85rem', zIndex: '100', color: 'var(--fg-widget)', background: 'var(--bg-widget)',
		border: '1px solid var(--border-widget)', borderRadius: '5px', boxShadow: '0 2px 8px #0000003d', overflow: 'hidden'
	},
	'.cm-tooltip.cm-tooltip-autocomplete': { overflow: 'visible' },
	'.cm-tooltip.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--font-code)', fontSize: '0.85rem', maxHeight: '16em', minWidth: '260px', borderRadius: '5px' },
	'.cm-tooltip.cm-tooltip-autocomplete > ul > li': { display: 'flex', alignItems: 'center', gap: '6px', padding: '0 8px 0 4px', height: '24px', lineHeight: '24px' },
	'.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': { background: 'var(--accent)', color: 'var(--fg-on-accent)' },
	'.cm-suggest-icon': { color: 'var(--icon)' },
	'li[aria-selected] .cm-suggest-icon': { color: 'inherit' },
	'.cm-suggest-icon svg': { display: 'block', width: '16px', height: '16px' },
	'.cm-completionMatchedText': { textDecoration: 'none', fontWeight: 'bold' },
	'.cm-completionDetail': { marginLeft: 'auto', paddingLeft: '16px', fontStyle: 'normal', opacity: '0.7' },
	'.cm-tooltip.cm-completionInfo': { maxWidth: '280px', padding: '6px 10px', margin: '0 4px', lineHeight: '1.4' },
	'.cm-sprig-hover': { maxWidth: '420px', padding: '6px 10px', lineHeight: '1.5' },
	'.cm-sprig-hover code': { fontFamily: 'var(--font-code)' },
	'.cm-sprig-hover b': { color: 'var(--heading-panel)' },
	'.cm-diagnostic': { padding: '4px 10px' },

	'.cm-panels': { color: 'var(--fg-panel)', backgroundColor: 'var(--bg-panel)' },
	'.cm-panels-bottom': { borderTop: '1px solid var(--border-panel)' },
	'.cm-textfield': { font: 'inherit', color: 'inherit', background: 'var(--bg-editor)', border: '1px solid var(--border-panel)', padding: '3px 6px' },
	'.cm-button': { font: 'inherit', color: 'var(--fg-on-accent)', background: 'var(--accent)', border: 'none', borderRadius: '3px', padding: '4px 10px' },

	[motion]: {
		'.cm-cursor': { transition: 'left 80ms ease-out, top 80ms ease-out' },
		'&.cm-focused > .cm-scroller > .cm-cursorLayer': { animationTimingFunction: 'ease-in-out !important' },
		'.cm-fold-open': { transition: 'opacity 150ms' },
		'.cm-tooltip': { animation: 'widget-in 100ms ease-out' }
	}
})

const light = [EditorView.theme({}), highlighting(lightColors), shared]
const dark = [EditorView.theme({}, { dark: true }), highlighting(darkColors), shared]

export const themeExtension = (theme: ThemeType): Extension => theme === 'dark' ? dark : light

export const themeCompartment = new Compartment()
