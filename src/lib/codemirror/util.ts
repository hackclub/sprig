import { EditorView, WidgetType } from '@codemirror/view'
import { h, render } from 'preact'
import type { ComponentType } from 'preact'

export type WidgetProps<T> = T & { getPos: () => number | null }

// Widgets are compared by their props alone. Positions change on every keystroke, so
// components look theirs up with getPos when needed instead of taking it as a prop.
export const makeWidget = <T extends {}>(Component: ComponentType<WidgetProps<T>>) => class extends WidgetType {
	props: T

	constructor(props: T) {
		super()
		this.props = props
	}

	override eq(other: this) {
		for (const key in this.props) {
			if (this.props[key] !== other.props[key]) return false
		}
		return true
	}
	override ignoreEvent() { return true }

	toDOM(view: EditorView) {
		const container = document.createElement('span')
		this.updateDOM(container, view)
		return container
	}
	override updateDOM(container: HTMLElement, view: EditorView) {
		const getPos = () => container.isConnected ? view.posAtDOM(container) : null
		render(h(Component, { ...this.props, getPos }), container)
		return true
	}
	override destroy(container: HTMLElement) { render(null, container) }
}
