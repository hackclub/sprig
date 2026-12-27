import { gamePlayerRef } from '../lib/state'
import styles from './touch-controls.module.css'

const pads = [['w', 'a', 's', 'd'], ['i', 'j', 'k', 'l']]
const areas = ['up', 'left', 'down', 'right']

export default function TouchControls() {
	return (
		<div class={styles.controls} role='group' aria-label='Game buttons'>
			{pads.map(keys => (
				<div key={keys[0]} class={styles.pad}>
					{keys.map((key, i) => (
						<button
							key={key}
							type='button'
							class={styles.key}
							style={{ gridArea: areas[i] }}
							onPointerDown={event => {
								event.preventDefault()
								gamePlayerRef.value?.sendKey(key)
							}}
							onKeyDown={event => {
								if (event.key !== 'Enter' && event.key !== ' ') return
								event.preventDefault()
								gamePlayerRef.value?.sendKey(key)
							}}
						>
							{key.toUpperCase()}
						</button>
					))}
				</div>
			))}
		</div>
	)
}
