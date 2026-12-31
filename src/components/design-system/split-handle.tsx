import { useSignal } from '@preact/signals'
import { useRef } from 'preact/hooks'
import styles from './split-handle.module.css'

interface SplitHandleProps {
	/** Direction of the divider line. The pane being sized is to its right or below it. */
	orientation: 'vertical' | 'horizontal'
	label: string
	value: number
	min: number
	max: () => number
	onResize: (size: number) => void
	onCommit: (size: number) => void
	onReset: () => void
}

const keyboardStep = 24

export default function SplitHandle(props: SplitHandleProps) {
	const dragging = useSignal(false)
	const start = useRef({ pointer: 0, size: 0 })
	const activePointer = useRef<number | null>(null)
	const size = useRef(props.value)
	size.current = props.value

	const vertical = props.orientation === 'vertical'
	const resize = (next: number) => {
		size.current = Math.round(Math.max(props.min, Math.min(props.max(), next)))
		props.onResize(size.current)
	}
	const stop = (pointerId?: number) => {
		if (!dragging.value || (pointerId !== undefined && activePointer.current !== pointerId)) return
		activePointer.current = null
		dragging.value = false
		props.onCommit(size.current)
	}

	return (
		<div
			role='separator'
			tabIndex={0}
			aria-label={props.label}
			aria-orientation={props.orientation}
			aria-valuenow={Math.round(props.value)}
			aria-valuemin={props.min}
			aria-valuemax={Math.round(props.max())}
			title='Drag to resize, double-click to reset'
			class={`${styles.handle} ${vertical ? styles.vertical : styles.horizontal} ${dragging.value ? styles.dragging : ''}`}
			onPointerDown={event => {
				if (event.button !== 0 || activePointer.current !== null) return
				event.preventDefault()
				// Keeps mouse, touch and pen drags on the handle while they cross the game's iframe
				event.currentTarget.setPointerCapture(event.pointerId)
				activePointer.current = event.pointerId
				start.current = { pointer: vertical ? event.clientX : event.clientY, size: props.value }
				dragging.value = true
			}}
			onPointerMove={event => {
				if (dragging.value && activePointer.current === event.pointerId)
					resize(start.current.size + start.current.pointer - (vertical ? event.clientX : event.clientY))
			}}
			onPointerUp={event => stop(event.pointerId)}
			onLostPointerCapture={event => stop(event.pointerId)}
			onDblClick={props.onReset}
			onKeyDown={event => {
				const grow = vertical ? 'ArrowLeft' : 'ArrowUp'
				const shrink = vertical ? 'ArrowRight' : 'ArrowDown'
				if (event.key === grow) resize(props.value + keyboardStep)
				else if (event.key === shrink) resize(props.value - keyboardStep)
				else if (event.key === 'Home') resize(props.min)
				else if (event.key === 'End') resize(props.max())
				else return
				event.preventDefault()
				props.onCommit(size.current)
			}}
		/>
	)
}
