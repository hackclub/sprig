import { IoClose } from 'react-icons/io5'
import { VscError, VscWarning } from 'react-icons/vsc'
import { codeEditor, cursorInfo, problems, problemsOpen } from '../lib/state'
import styles from './problem-list.module.css'

export default function ProblemList() {
	if (!problemsOpen.value) return null
	const { line: currentLine, column: currentColumn } = cursorInfo.value
	const errors = problems.value.filter(({ severity }) => severity === 'error').length
	const warnings = problems.value.length - errors
	const hasExactMatch = problems.value.some(({ line, column }) => line === currentLine && column === currentColumn)

	return (
		<section
			id='problem-list'
			class={styles.panel}
			aria-label='Problems'
			onKeyDown={event => {
				if (event.key !== 'Escape') return
				problemsOpen.value = false
				codeEditor.value?.focus()
			}}
		>
			<header class={styles.header}>
				<h2>Problems</h2>
				{problems.value.length > 0 && (
					<span class={styles.counts}>
						{errors > 0 && <span class={styles.countBadge}><VscError className={styles.error} aria-label='errors' />{errors}</span>}
						{warnings > 0 && <span class={styles.countBadge}><VscWarning className={styles.warning} aria-label='warnings' />{warnings}</span>}
					</span>
				)}
				<button type='button' aria-label='Close problems' onClick={() => { problemsOpen.value = false }}><IoClose /></button>
			</header>
			{problems.value.length === 0 ? <p class={styles.none}>No problems found.</p> : (
				<ul class={styles.list}>
					{problems.value.map(({ line, column, message, severity }) => {
						const active = hasExactMatch ? line === currentLine && column === currentColumn : line === currentLine
						return (
							<li key={`${line}:${column} ${message}`}>
								<button type='button' aria-current={active} onClick={() => codeEditor.value?.goToLine(line, column)}>
									{severity === 'error'
										? <VscError className={styles.error} aria-label='Error' />
										: <VscWarning className={styles.warning} aria-label='Warning' />}
									<span class={styles.message}>{message}</span>
									<span class={styles.line}>Line {line}</span>
								</button>
							</li>
						)
					})}
				</ul>
			)}
		</section>
	)
}
