import styles from './search-box.module.css'
import { VscArrowDown, VscArrowUp, VscCaseSensitive, VscClose, VscRegex, VscReplace, VscReplaceAll, VscWholeWord } from 'react-icons/vsc'
import { closeSearchPanel, findNext, findPrevious, replaceAll, replaceNext, SearchQuery } from '@codemirror/search'
import type { Command } from '@codemirror/view'
import type { Signal } from '@preact/signals'
import { modIcon } from '../lib/utils/events'
import { useEffect, useRef } from 'preact/hooks'
import { tinykeys } from 'tinykeys'

interface SearchBoxProps {
	query: Signal<SearchQuery>
	cursor: Signal<{ index: number, count: number }>
	runCommand: (action: Command) => void
}

export default function SearchBox({ query, cursor, runCommand }: SearchBoxProps) {
	const update = (diff: Partial<SearchQuery>) => {
		query.value = new SearchQuery({
			...query.value,
			...diff
		})
	}

	const findInput = useRef<HTMLInputElement>(null)
	const replaceInput = useRef<HTMLInputElement>(null)
	
	useEffect(() => {
		findInput.current!.focus()
		findInput.current!.select()
		const cleanups = [
			tinykeys(findInput.current!, {
				'Enter': () => runCommand(findNext),
				'Shift+Enter': () => runCommand(findPrevious)
			}),
			tinykeys(replaceInput.current!, {
				'Enter': () => runCommand(replaceNext),
				'$mod+Enter': () => runCommand(replaceAll)
			})
		]
		return () => cleanups.forEach(cleanup => cleanup())
	}, [])

	return (
		<div class={styles.container} role='search'>
			<div class={styles.row}>
				<div class={styles.input}>
					<input
						type='text'
						placeholder='Find'
						aria-label='Find'
						main-field='true'
						value={query.value.search}
						onInput={(event) => update({ search: event.currentTarget.value })}
						ref={findInput}
					/>

					<div class={styles.icons}>
						<button
							type='button'
							class={query.value.caseSensitive ? styles.active : ''}
							aria-pressed={query.value.caseSensitive}
							onClick={() => update({ caseSensitive: !query.value.caseSensitive })}
							title='Match Case'
							aria-label='Match Case'
						>
							<VscCaseSensitive />
						</button>
						<button
							type='button'
							class={query.value.wholeWord ? styles.active : ''}
							aria-pressed={query.value.wholeWord}
							onClick={() => update({ wholeWord: !query.value.wholeWord })}
							title='Match Whole Word'
							aria-label='Match Whole Word'
						>
							<VscWholeWord />
						</button>
						<button
							type='button'
							class={query.value.regexp ? styles.active : ''}
							aria-pressed={query.value.regexp}
							onClick={() => update({ regexp: !query.value.regexp })}
							title='Use Regular Expression'
							aria-label='Use Regular Expression'
						>
							<VscRegex />
						</button>
					</div>
				</div>

				<div aria-live='polite' class={`${styles.results} ${cursor.value.count === 0 && query.value.valid ? styles.error : ''}`}>
					{!query.value.search
						? ''
						: cursor.value.count === 0
						? 'No results'
						: cursor.value.index === 0
							? `${cursor.value.count} results`
							: `${cursor.value.index} of ${cursor.value.count}`}
				</div>

				<div class={styles.icons}>
					<button
						type='button'
						disabled={cursor.value.count === 0}
						onClick={() => runCommand(findPrevious)}
						title='Previous Match (⇧Enter)'
						aria-label='Previous Match (⇧Enter)'
					>
						<VscArrowUp />
					</button>
					<button
						type='button'
						disabled={cursor.value.count === 0}
						onClick={() => runCommand(findNext)}
						title='Next Match (Enter)'
						aria-label='Next Match (Enter)'
					>
						<VscArrowDown />
					</button>
					<button
						type='button'
						onClick={() => runCommand(closeSearchPanel)}
						title='Close (Escape)'
						aria-label='Close (Escape)'
					>
						<VscClose />
					</button>
				</div>
			</div>

			<div class={styles.row}>
				<div class={styles.input}>
					<input
						type='text'
						placeholder='Replace'
						aria-label='Replace'
						name='replace'
						value={query.value.replace}
						onInput={(event) => update({ replace: event.currentTarget.value })}
						ref={replaceInput}
					/>
				</div>

				<div class={styles.icons}>
					<button
						type='button'
						disabled={!query.value.valid}
						onClick={() => runCommand(replaceNext)}
						title='Replace (Enter)'
						aria-label='Replace (Enter)'
					>
						<VscReplace />
					</button>
					<button
						type='button'
						disabled={!query.value.valid}
						onClick={() => runCommand(replaceAll)}
						title={`Replace All (${modIcon()}Enter)`}
						aria-label={`Replace All (${modIcon()}Enter)`}
					>
						<VscReplaceAll />
					</button>
				</div>
			</div>
		</div>
	)
}