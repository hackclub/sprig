import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { type Extension, Compartment } from '@codemirror/state'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import type { ThemeType } from '../state'

const lightHighlight = HighlightStyle.define([
	{ tag: [tags.keyword, tags.operatorKeyword, tags.modifier], color: '#8027a8' },
	{ tag: [tags.string, tags.special(tags.string), tags.regexp], color: '#a31515' },
	{ tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#0b6e4f' },
	{ tag: tags.comment, color: '#6a6f76', fontStyle: 'italic' },
	{ tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#7a4f00' },
	{ tag: tags.definition(tags.variableName), color: '#0046c7' },
	{ tag: [tags.propertyName, tags.definition(tags.propertyName)], color: '#1f5f8b' },
	{ tag: tags.invalid, color: '#c92a2a' }
])

const shared = EditorView.theme({
	'.cm-content': { paddingBottom: '40vh' },
	'&.cm-focused': { outline: 'none' },
	'.cm-tooltip': { fontFamily: 'var(--font-text)', fontSize: '0.85rem', zIndex: '100' },
	'.cm-tooltip.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--font-code)', maxHeight: '14em' },
	'.cm-tooltip.cm-tooltip-autocomplete > ul > li': { padding: '3px 8px', lineHeight: '1.4' },
	'.cm-tooltip-autocomplete ul li[aria-selected]': { background: 'var(--accent)', color: '#ffffff' },
	'.cm-completionInfo': { maxWidth: '280px', padding: '6px 10px' },
	'.cm-sprig-hover': { maxWidth: '360px', padding: '6px 10px', lineHeight: '1.4' },
	'.cm-sprig-hover code': { fontFamily: 'var(--font-code)', fontWeight: 'bold' },
	'.cm-diagnostic': { padding: '4px 10px' },
	'.cm-foldPlaceholder': { cursor: 'pointer', padding: '0 4px' }
})

const light = EditorView.theme({
	'&': { backgroundColor: '#ffffff', color: '#1f2328' },
	'.cm-gutters': { backgroundColor: '#f8f9fa', color: '#6a6f76' },
	'.cm-activeLine': { backgroundColor: '#0789690f' },
	'.cm-activeLineGutter': { backgroundColor: '#07896920', color: '#1f2328' },
	'&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { background: '#b9e3d6' }
})

export const themeExtension = (theme: ThemeType): Extension =>
	theme === 'dark' ? [oneDark, shared] : [light, syntaxHighlighting(lightHighlight), shared]

export const themeCompartment = new Compartment()
