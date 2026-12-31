import { useEffect, useRef } from 'preact/hooks'
import { clearLogs, logInfo } from '../lib/console-log'
import { codeEditor } from '../lib/state'
import styles from './game-console.module.css'

export default function GameConsole() {
	const list = useRef<HTMLUListElement>(null)
	const following = useRef(true)

	// Follow new output, unless you scrolled up to read something
	useEffect(() => {
		if (logInfo.value.length === 0) following.current = true
		else if (following.current && list.current) list.current.scrollTop = list.current.scrollHeight
	}, [logInfo.value])

	return (
		<div class={styles.console}>
			<div class={styles.toolbar}>
				<span>Output from console.log and console.error</span>
				<button type='button' disabled={!logInfo.value.length} onClick={clearLogs}>Clear</button>
			</div>
			{logInfo.value.length === 0
				? <p class={styles.empty}>Logs will show here...</p>
				: <ul
					class={styles.list}
					ref={list}
					role='log'
					onScroll={({ currentTarget: { scrollTop, scrollHeight, clientHeight } }) => {
						following.current = scrollHeight - scrollTop - clientHeight < 24
					}}
				>
					{logInfo.value.map(({ args, nums: [line, column], isErr, count }, i) => (
						<li key={i} class={isErr ? styles.error : ''}>
							{count && <span class={styles.count} title={`Logged ${count} times in a row`}>{count}</span>}
							<span class={styles.message}>{args.length === 0 ? '(empty)' : args.join(' ')}</span>
							{line ? <button type='button' title='Go to this line' onClick={() => codeEditor.value?.goToLine(line)}>{line}:{column}</button> : null}
						</li>
					))}
				</ul>}
		</div>
	)
}
