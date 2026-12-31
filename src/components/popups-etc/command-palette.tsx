import { useSignal } from '@preact/signals'
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks'
import type { EditorView } from '@codemirror/view'
import { type Command, editorCommands, filterCommands } from '../../lib/codemirror/commands'
import type { PageCommand } from '../../lib/editor/code-editor'
import { formatKeys } from '../../lib/shortcuts'
import { showCommands } from '../../lib/state'
import { modIcon } from '../../lib/utils/events'
import styles from './command-palette.module.css'

interface PaletteProps {
	view: EditorView
	commands: PageCommand[]
}

function Palette({ view, commands }: PaletteProps) {
	const dialog = useRef<HTMLDialogElement>(null)
	const query = useSignal('')
	const selected = useSignal(0)
	const chosen = useRef<Command | null>(null)
	const mac = modIcon() === '⌘'
	const matches = filterCommands([...commands, ...editorCommands], query.value)

	// A plain effect would run after the next paint, and lose anything typed before then
	useLayoutEffect(() => dialog.current?.showModal(), [])
	useEffect(() => {
		dialog.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
	}, [selected.value])

	const choose = (command: Command | undefined) => {
		if (!command) return
		chosen.current = command
		dialog.current?.close()
	}

	return (
		<dialog
			ref={dialog}
			class={styles.palette}
			aria-label='Commands'
			onClose={() => {
				showCommands.value = false
				// Focus first, since some commands move it somewhere else
				view.focus()
				chosen.current?.run(view)
			}}
			onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
		>
			<input
				type='text'
				role='combobox'
				aria-expanded='true'
				aria-controls='command-list'
				aria-activedescendant={matches.length ? `command-${selected.value}` : undefined}
				aria-label='Search commands'
				placeholder='Type a command'
				autocomplete='off'
				spellcheck={false}
				value={query.value}
				onInput={event => {
					query.value = event.currentTarget.value
					selected.value = 0
				}}
				onKeyDown={event => {
					if (event.isComposing) return
					const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
					if (step && matches.length) selected.value = (selected.value + step + matches.length) % matches.length
					else if (event.key === 'Enter') choose(matches[selected.value])
					else return
					event.preventDefault()
				}}
			/>
			<ul id='command-list' role='listbox' aria-label='Commands'>
				{matches.map((command, i) => (
					<li
						key={command.label}
						id={`command-${i}`}
						role='option'
						aria-selected={i === selected.value}
						onPointerMove={() => selected.value = i}
						onClick={() => choose(command)}
					>
						{command.label}
						{command.keys && <kbd>{formatKeys({ keys: command.keys, macKeys: command.macKeys, label: '' }, mac)}</kbd>}
					</li>
				))}
			</ul>
			{!matches.length && <p>No commands match.</p>}
		</dialog>
	)
}

export default function CommandPalette(props: PaletteProps) {
	return showCommands.value ? <Palette {...props} /> : null
}
