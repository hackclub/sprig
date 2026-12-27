import { useSignal, useSignalEffect } from '@preact/signals'
import { useEffect, useRef } from 'preact/hooks'
import { IoClose } from 'react-icons/io5'
import { tinykeys } from 'tinykeys'
import { usePopupCloseClick } from '../../lib/utils/popup-close-click'
import { bitmaps, codeMirror, editors, gamePlayerRef, openEditor } from '../../lib/state'
import styles from './editor-modal.module.css'
import { extractLegendBitmaps } from '../../lib/engine/legend-extractor'
import { templateEdit } from '../../lib/codemirror/open-template'

export default function EditorModal() {
	const Content = openEditor.value ? editors[openEditor.value.kind].modalContent : () => null
	const text = useSignal(openEditor.value?.text ?? '');
	const dialog = useRef<HTMLDivElement>(null)

	useSignalEffect(() => {
		if (openEditor.value) text.value = openEditor.value.text
	})

	// Sync editor text changes with code. Changes made to the code from elsewhere (undo, or
	// someone else in the room) arrive through openEditor and already match the document.
	useEffect(() => {
		// Signals are killing me but useEffect was broken and I need to ship this
		// This is probably bad practice
		const _openEditor = openEditor.peek() // Gotta peek to avoid cycles
		const _text = text.value // But we want to sub to this
		if (!codeMirror.value || !_openEditor) return

		const { from, to } = _openEditor.editRange
		if (codeMirror.value.state.sliceDoc(from, to) === _text) return

		codeMirror.value.dispatch({
			changes: { from, to, insert: _text },
			annotations: templateEdit.of(true),
			userEvent: 'input.template'
		})

		openEditor.value = {
			..._openEditor,
			text: _text,
			editRange: { from, to: from + _text.length }
		}
	}, [text.value]);

	// The legend may have changed along with the code
	useEffect(() => {
		if (openEditor.value?.kind !== 'map' || !openEditor.value.revision) return
		const code = codeMirror.value?.state.doc.toString() ?? ''
		const extracted = extractLegendBitmaps(code)
		if (extracted.length > 0) bitmaps.value = extracted
		gamePlayerRef.value?.extractBitmaps(code)
	}, [openEditor.value?.revision]);

	const isOpen = !!openEditor.value
	useEffect(() => {
		if (!isOpen) return undefined
		dialog.current?.focus()
		return () => codeMirror.value?.focus()
	}, [isOpen])

	usePopupCloseClick(styles.content!, () => openEditor.value = null, !!openEditor.value)
	useEffect(() => tinykeys(window, {
		'Escape': () => openEditor.value = null
	}), [])
	if (!openEditor.value) return null

	return (
		<div class={styles.overlay} role='dialog' aria-modal='true' aria-label={`${editors[openEditor.value.kind].label} editor`} tabIndex={-1} ref={dialog}>
			<div class={`${styles.container} ${editors[openEditor.value.kind].fullsizeModal ? styles.fullsize : ''}`}>
				<button type='button' class={styles.close} aria-label='Close'><IoClose /></button>
				<div class={styles.content}><Content text={text} /></div>
			</div>
		</div>
	)
}
