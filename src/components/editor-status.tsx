import { FaRegKeyboard } from 'react-icons/fa'
import { VscError, VscPass, VscWarning } from 'react-icons/vsc'
import { codeEditor, cursorInfo, problems, problemsOpen } from '../lib/state'
import styles from './editor-status.module.css'

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export default function EditorStatus() {
	const { line, column, selected, cursors } = cursorInfo.value
	const errors = problems.value.filter(({ severity }) => severity === 'error').length
	const warnings = problems.value.length - errors
	const summary = [errors && plural(errors, 'error'), warnings && plural(warnings, 'warning')].filter(Boolean).join(', ')

	return (
		<div class={styles.status}>
			<button
				type='button'
				class={`${styles.item} ${errors ? styles.hasErrors : ''}`}
				aria-expanded={problemsOpen.value}
				aria-controls='problem-list'
				title={problemsOpen.value ? 'Hide problems' : 'Show problems'}
				onClick={() => { problemsOpen.value = !problemsOpen.value }}
			>
				{errors ? <VscError /> : warnings ? <VscWarning /> : <VscPass />}
				<span>{summary || 'No problems'}</span>
			</button>

			<button
				type='button'
				class={`${styles.item} ${styles.cursor}`}
				title='Go to line (Ctrl+G)'
				onClick={() => codeEditor.value?.openGoToLine()}
			>
				Ln {line}, Col {column}
				{cursors > 1 ? ` (${cursors} cursors)` : selected ? ` (${selected} selected)` : ''}
			</button>
			<button type='button' class={styles.item} onClick={() => codeEditor.value?.showCommands()} title='All commands (F1)'>
				<FaRegKeyboard />
				<span class={styles.wide}>Commands</span>
			</button>
		</div>
	)
}
