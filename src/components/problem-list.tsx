import { IoClose } from 'react-icons/io5'
import { VscError, VscWarning } from 'react-icons/vsc'
import { codeEditor, cursorInfo, problems, problemsOpen } from '../lib/state'
import styles from './problem-list.module.css'

export default function ProblemList() {
	if (!problemsOpen.value) return null
	const { line: currentLine } = cursorInfo.value

	return (
		<section id='problem-list' class={styles.panel} aria-label='Problems'>
			<header class={styles.header}>
				<h2>Problems</h2>
				{problems.value.length > 0 && <span class={styles.count}>{problems.value.length}</span>}
				<button type='button' aria-label='Close problems' onClick={() => { problemsOpen.value = false }}><IoClose /></button>
			</header>
			{problems.value.length === 0 ? <p class={styles.none}>No problems found.</p> : (
				<ul class={styles.list}>
					{problems.value.map(({ line, column, message, severity }) => (
						<li key={`${line}:${column} ${message}`}>
							<button type='button' aria-current={line === currentLine} onClick={() => codeEditor.value?.goToLine(line, column)}>
								{severity === 'error'
									? <VscError className={styles.error} aria-label='Error' />
									: <VscWarning className={styles.warning} aria-label='Warning' />}
								<span class={styles.message}>{message}</span>
								<span class={styles.line}>Line {line}</span>
							</button>
						</li>
					))}
				</ul>
			)}
		</section>
	)
}
