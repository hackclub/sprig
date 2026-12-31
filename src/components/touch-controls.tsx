import { useRef } from 'preact/hooks'
import { gamePlayerRef } from '../lib/state'
import styles from './touch-controls.module.css'

const pads = [['w', 'a', 's', 'd'], ['i', 'j', 'k', 'l']]
const areas = ['up', 'left', 'down', 'right']

export default function TouchControls() {
	const handledKeys = useRef(new Set<string>())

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
								handledKeys.current.delete(key)
								gamePlayerRef.value?.sendKey(key)
							}}
							onKeyDown={event => {
								if (event.key !== 'Enter' && event.key !== ' ') return
								event.preventDefault()
								handledKeys.current.add(key)
								gamePlayerRef.value?.sendKey(key)
							}}
							onKeyUp={event => {
								if (event.key !== 'Enter' && event.key !== ' ') return
								// Native click (if any) fires as the key action's default, after this handler
								setTimeout(() => handledKeys.current.delete(key))
							}}
							onClick={event => {
								// Pointer clicks already sent a key on pointerdown
								if (event.detail > 0) return
								if (handledKeys.current.delete(key)) return
								gamePlayerRef.value?.sendKey(key)
							}}
							onBlur={() => handledKeys.current.delete(key)}
						>
							{key.toUpperCase()}
						</button>
					))}
				</div>
			))}
		</div>
	)
}
