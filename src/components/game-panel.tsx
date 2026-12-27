import type { ComponentChildren } from 'preact'
import { VscDebugRestart, VscDebugStart, VscDebugStop, VscMute, VscUnmute } from 'react-icons/vsc'
import { gameRunning, muted } from '../lib/state'
import TouchControls from './touch-controls'
import styles from './game-panel.module.css'

interface GamePanelProps {
	/** Take up all spare height, rather than only what the screen needs */
	fill: boolean
	shaking: boolean
	onRun: () => void
	onStop: () => void
	children: ComponentChildren
}

export default function GamePanel({ fill, shaking, onRun, onStop, children }: GamePanelProps) {
	const running = gameRunning.value
	const soundLabel = muted.value ? 'Unmute' : 'Mute'

	return (
		<section class={`${styles.panel} ${fill ? styles.fill : ''}`} aria-label='Game'>
			<header class={styles.header} title='The screen on a real Sprig is 160×128 pixels'>
				<span class={`${styles.light} ${running ? styles.on : ''}`} />
				<h2>Sprig</h2>
				<span class={styles.state}>{running ? 'Running' : 'Stopped'}</span>
				<button type='button' onClick={onRun} aria-label={running ? 'Restart' : 'Start'} title={`${running ? 'Restart' : 'Start'} (Shift+Enter)`}>
					{running ? <VscDebugRestart /> : <VscDebugStart />}
				</button>
				<button type='button' onClick={onStop} disabled={!running} aria-label='Stop' title='Stop'><VscDebugStop /></button>
				<button type='button' onClick={() => muted.value = !muted.value} aria-label={soundLabel} title={soundLabel}>
					{muted.value ? <VscMute /> : <VscUnmute />}
				</button>
			</header>

			<div class={styles.device}>
				<div class={styles.screenArea}>
					<div class={`${styles.screen} ${shaking ? 'shake' : ''}`}>
						{children}
						{!running && (
							<button type='button' class={styles.idle} onClick={onRun}>
								<VscDebugStart />
								<strong>Run your game</strong>
								<span>or press Shift+Enter in the code</span>
							</button>
						)}
					</div>
				</div>
				<TouchControls />
			</div>
		</section>
	)
}
