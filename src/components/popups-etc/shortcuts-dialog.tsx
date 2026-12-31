import { useEffect, useRef } from 'preact/hooks'
import { IoClose } from 'react-icons/io5'
import { editorEngine } from '../../lib/editor/code-editor'
import { formatKeys, shortcutsFor } from '../../lib/shortcuts'
import { codeEditor, showShortcuts } from '../../lib/state'
import { modIcon } from '../../lib/utils/events'
import styles from './shortcuts-dialog.module.css'

export default function ShortcutsDialog() {
	const dialog = useRef<HTMLDialogElement>(null)
	const mac = modIcon() === '⌘'

	useEffect(() => {
		if (showShortcuts.value) dialog.current?.showModal()
		else dialog.current?.close()
	}, [showShortcuts.value])

	if (!showShortcuts.value) return null
	return (
		<dialog
			ref={dialog}
			class={styles.dialog}
			aria-labelledby='shortcuts-title'
			onClose={() => {
				showShortcuts.value = false
				codeEditor.value?.focus()
			}}
			onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
		>
			<div class={styles.content}>
				<header class={styles.header}>
					<h2 id='shortcuts-title'>Keyboard shortcuts</h2>
					<button type='button' class={styles.close} aria-label='Close' onClick={() => dialog.current?.close()}><IoClose /></button>
				</header>
				<div class={styles.groups}>
					{shortcutsFor(editorEngine.value).map(({ title, shortcuts }) => (
						<section key={title}>
							<h3>{title}</h3>
							<dl>
								{shortcuts.map(shortcut => (
									<div key={shortcut.label} class={styles.row}>
										<dt>{shortcut.label}</dt>
										<dd><kbd>{formatKeys(shortcut, mac)}</kbd></dd>
									</div>
								))}
							</dl>
						</section>
					))}
				</div>
			</div>
		</dialog>
	)
}
