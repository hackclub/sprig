import { editor } from 'monaco-editor/editor'
import { darkColors, lightColors, type SyntaxColors } from '../editor/colors'
import type { ThemeType } from '../state'

const tokenRules = (colors: SyntaxColors): editor.ITokenThemeRule[] => Object.entries({
	'keyword': colors.keyword,
	'keyword.control': colors.control,
	'identifier': colors.variable,
	'function': colors.function,
	'type.identifier': colors.type,
	'string': colors.string,
	'string.escape': colors.regexp,
	'regexp': colors.regexp,
	'number': colors.number,
	'comment': colors.comment,
	'invalid': colors.invalid
}).map(([token, foreground]) => ({ token, foreground }))

/** Monaco can't use CSS variables itself, so this copies the page's colors into its theme. */
export const applyTheme = (theme: ThemeType): void => {
	const dark = theme === 'dark'
	const css = getComputedStyle(document.documentElement)
	const page = (name: string) => css.getPropertyValue(`--${name}`).trim()

	editor.defineTheme('sprig', {
		base: dark ? 'vs-dark' : 'vs',
		inherit: true,
		rules: tokenRules(dark ? darkColors : lightColors),
		colors: {
			'editor.background': page('bg-editor'),
			'editor.foreground': page('fg-editor'),
			'editorLineNumber.foreground': page('line-number'),
			'editorLineNumber.activeForeground': page('fg-editor'),
			'editor.lineHighlightBackground': dark ? '#ffffff0a' : theme === 'busker' ? '#00000008' : '#00000006',
			'editor.lineHighlightBorder': page('active-line'),
			'editorIndentGuide.background1': page('indent-guide'),
			'scrollbarSlider.background': dark ? '#ffffff1f' : '#0000001f',
			'scrollbarSlider.hoverBackground': dark ? '#ffffff33' : '#00000033',
			'scrollbarSlider.activeBackground': dark ? '#ffffff47' : '#00000047',
			'editor.foldBackground': dark ? '#ffffff0a' : '#00000008',
			'editorCursor.foreground': page('caret'),
			'editor.selectionBackground': page('selection'),
			'editor.selectionHighlightBackground': page('selection-match'),
			'editorStickyScroll.background': page('bg-editor'),
			'editorStickyScrollHover.background': page('active-line'),
			'editorWidget.background': page('bg-widget'),
			'editorWidget.foreground': page('fg-widget'),
			'editorWidget.border': page('border-widget'),
			'editorHoverWidget.background': page('bg-widget'),
			'editorHoverWidget.border': page('border-widget'),
			'editorSuggestWidget.background': page('bg-widget'),
			'editorSuggestWidget.border': page('border-widget'),
			'editorSuggestWidget.selectedBackground': page('accent'),
			'editorSuggestWidget.selectedForeground': page('fg-on-accent'),
			'editorSuggestWidget.selectedIconForeground': page('fg-on-accent'),
			'editorSuggestWidget.focusHighlightForeground': page('fg-on-accent'),
			'editorMarkerNavigation.background': page('bg-widget'),
			'editorMarkerNavigationError.background': page('border-widget'),
			'editorMarkerNavigationError.headerBackground': page('bg-widget'),
			'editorMarkerNavigationWarning.background': page('border-widget'),
			'editorMarkerNavigationWarning.headerBackground': page('bg-widget'),
			'quickInput.background': page('bg-widget'),
			'quickInput.foreground': page('fg-widget'),
			'quickInputList.focusBackground': page('accent'),
			'quickInputList.focusForeground': page('fg-on-accent'),
			'list.highlightForeground': page('symbol-variable'),
			'menu.background': page('bg-widget'),
			'menu.foreground': page('fg-widget'),
			'menu.selectionBackground': page('accent'),
			'menu.selectionForeground': page('fg-on-accent'),
			'focusBorder': page('accent')
		}
	})
	editor.setTheme('sprig')
}
