import { FaRegKeyboard } from 'react-icons/fa'
import { VscError, VscPass, VscWarning } from 'react-icons/vsc'
import { codeEditor, cursorInfo, problems } from '../lib/state'
import styles from './editor-status.module.css'

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export default function EditorStatus() {
	const { line, column, selected, cursors } = cursorInfo.value
	const errors = problems.value.filter(({ severity }) => severity === 'error').length
	const warnings = problems.value.length - errors
	const summary = [errors && plural(errors, 'error'), warnings && plural(warnings, 'warning')].filter(Boolean).join(', ')
	const [first, ...others] = problems.value

	return (
		<div class={styles.status}>
			<button
				type='button'
				class={`${styles.item} ${styles.problems}`}
				disabled={!first}
				title={others.length ? 'Show all problems' : first ? `${first.message} (go to problem: F8)` : undefined}
				{...others.length
					? { popovertarget: 'problem-list' }
					: { onClick: () => codeEditor.value?.goToNextProblem() }}
			>
				{errors ? <VscError /> : warnings ? <VscWarning /> : <VscPass />}
				<span class={styles.summary}>{others.length ? summary : first ? `${summary}: line ${first.line}, ${first.message}` : 'No problems'}</span>
			</button>
			{others.length > 0 && (
				<ul id='problem-list' class={styles.list} popover='auto' aria-label='Problems'>
					{problems.value.map(({ line, message, severity }) => (
						<li key={`${line} ${message}`}>
							<button type='button' onClick={() => codeEditor.value?.goToLine(line)}>
								{severity === 'error' ? <VscError className={styles.error} /> : <VscWarning className={styles.warning} />}
								<span>{message}</span>
								<span class={styles.line}>Line {line}</span>
							</button>
						</li>
					))}
				</ul>
			)}

			<div class={styles.item}>
				Ln {line}, Col {column}
				{cursors > 1 ? ` (${cursors} cursors)` : selected ? ` (${selected} selected)` : ''}
			</div>
			<button type='button' class={styles.item} onClick={() => codeEditor.value?.showCommands()} title='All commands (F1)'>
				<FaRegKeyboard />
				<span class={styles.wide}>Commands</span>
			</button>
		</div>
	)
}
