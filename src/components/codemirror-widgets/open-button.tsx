import { parser } from '@lezer/javascript'
import { findTemplates, openTemplate } from '../../lib/editor/templates'
import { codeEditor, editors, type EditorKind } from '../../lib/state'
import BitmapPreview from '../design-system/bitmap-preview'
import styles from './open-button.module.css'

interface OpenButtonProps {
	kind: EditorKind
	text: string
	getPos: () => number | null
}

export default function OpenButton(props: OpenButtonProps) {
	const { label, icon: Icon } = editors[props.kind]
	return (
		<button
			class={styles.openButton}
			type='button'
			aria-label={`Edit ${label}`}
			onClick={() => {
				const code = codeEditor.value?.getCode() ?? ''
				const template = findTemplates(parser.parse(code), (from, to) => code.slice(from, to)).find(({ nameFrom }) => nameFrom === props.getPos())
				if (template) openTemplate(code, template)
			}}
		>
			<span class={styles.label}>{label}</span>
			<Icon />
			{props.kind === 'bitmap' && <BitmapPreview text={props.text} class={styles.bitmapPreview} />}
		</button>
	)
}
