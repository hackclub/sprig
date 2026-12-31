import { useSignal } from '@preact/signals'
import { IoArrowForward } from 'react-icons/io5'
import Button from '../design-system/button'
import styles from './mobile-unsupported.module.css'

export default function MobileUnsupported() {
	const dismissed = useSignal(false)
	if (dismissed.value) return null

	return (
		<div class={styles.overlay} role='dialog' aria-modal='true' aria-label='Small screen notice'>
			<div class={styles.modal}>
				<p>The Sprig editor works best on a computer. You can still edit here, or play games shared with you and in the gallery.</p>

				<div class={styles.buttons}>
					<Button accent onClick={() => dismissed.value = true}>Use the editor anyway</Button>
					<a href='/gallery'>
						<Button icon={IoArrowForward} iconSide='right'>
							Open gallery
						</Button>
					</a>
				</div>
			</div>
		</div>
	)
}
