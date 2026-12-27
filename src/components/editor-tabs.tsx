import type { Signal } from '@preact/signals'
import { type PersistenceState, PersistenceStateKind } from '../lib/state'
import styles from './editor-tabs.module.css'

const fileName = (state: PersistenceState): string => {
	const game = state.kind === PersistenceStateKind.PERSISTED && state.game !== 'LOADING' ? state.game.name
		: state.kind === PersistenceStateKind.SHARED ? state.name
		: ''
	return `${game || 'untitled'}.js`
}

export default function EditorTabs({ persistenceState }: { persistenceState: Signal<PersistenceState> }) {
	const state = persistenceState.value
	const unsaved = state.stale && !('cloudSaveState' in state && state.cloudSaveState === 'SAVED')
	return (
		<div class={styles.tabs}>
			<div class={styles.tab}>
				<span class={styles.js} aria-hidden='true'>JS</span>
				<span class={styles.name}>{fileName(state)}</span>
				{unsaved && <span class={styles.dot} role='img' aria-label='Unsaved changes' title='Unsaved changes' />}
			</div>
		</div>
	)
}
