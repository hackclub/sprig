import { nextDiagnostic } from '@codemirror/lint'
import { FaRegKeyboard } from 'react-icons/fa'
import { VscError, VscPass, VscWarning } from 'react-icons/vsc'
import { codeMirror, cursorInfo, problems, showCommands } from '../lib/state'
import styles from './editor-status.module.css'

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export default function EditorStatus() {
	const { line, column, selected, cursors } = cursorInfo.value
	const errors = problems.value.filter(({ severity }) => severity === 'error').length
	const warnings = problems.value.length - errors
	const summary = [errors && plural(errors, 'error'), warnings && plural(warnings, 'warning')].filter(Boolean).join(', ')
	const first = problems.value[0]

	return (
		<div class={styles.status}>
			<button
				type='button'
				class={`${styles.item} ${styles.problems}`}
				disabled={!first}
				title={first ? `${first.message} (go to problem: F8)` : undefined}
				onClick={() => {
					if (!codeMirror.value) return
					nextDiagnostic(codeMirror.value)
					codeMirror.value.focus()
				}}
			>
				{errors ? <VscError /> : warnings ? <VscWarning /> : <VscPass />}
				<span class={styles.summary}>{first ? `${summary}: line ${first.line}, ${first.message}` : 'No problems'}</span>
			</button>

			<div class={styles.item}>
				Ln {line}, Col {column}
				{cursors > 1 ? ` (${cursors} cursors)` : selected ? ` (${selected} selected)` : ''}
			</div>
			<button type='button' class={styles.item} onClick={() => (showCommands.value = true)} title='All commands (F1)'>
				<FaRegKeyboard />
				<span class={styles.wide}>Commands</span>
			</button>
		</div>
	)
}
