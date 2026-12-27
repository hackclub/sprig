import type { Completion } from '@codemirror/autocomplete'
import { h, render } from 'preact'
import type { IconType } from 'react-icons'
import { VscChevronDown, VscChevronRight, VscSymbolClass, VscSymbolColor, VscSymbolConstant, VscSymbolKeyword, VscSymbolMethod, VscSymbolMisc, VscSymbolProperty, VscSymbolVariable } from 'react-icons/vsc'

const suggestionIcons: Record<string, [IconType, string]> = {
	function: [VscSymbolMethod, 'var(--symbol-method)'],
	method: [VscSymbolMethod, 'var(--symbol-method)'],
	variable: [VscSymbolVariable, 'var(--symbol-variable)'],
	property: [VscSymbolProperty, 'var(--symbol-variable)'],
	class: [VscSymbolClass, 'var(--symbol-class)'],
	type: [VscSymbolClass, 'var(--symbol-class)'],
	constant: [VscSymbolConstant, 'inherit'],
	keyword: [VscSymbolKeyword, 'inherit'],
	template: [VscSymbolColor, 'var(--accent)']
}

const iconElement = (icon: IconType, className: string, color = 'inherit'): HTMLElement => {
	const element = document.createElement('span')
	element.className = className
	element.style.setProperty('--icon', color)
	element.setAttribute('aria-hidden', 'true')
	render(h(icon as any, {}), element)
	return element
}

/** CodeMirror's own icons are text characters, one of which browsers draw as a key emoji. */
export const suggestionIcon = ({ type }: Completion): HTMLElement => {
	const [icon, color] = suggestionIcons[type ?? ''] ?? [VscSymbolMisc, 'inherit']
	return iconElement(icon, 'cm-suggest-icon', color)
}

export const foldMarker = (open: boolean): HTMLElement =>
	iconElement(open ? VscChevronDown : VscChevronRight, open ? 'cm-fold-open' : 'cm-fold-closed')
