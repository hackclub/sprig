import { bitmaps, codeMirror, editors, gamePlayerRef, openEditor, type EditorKind } from '../../lib/state'
import BitmapPreview from '../design-system/bitmap-preview'
import styles from './open-button.module.css'
import { extractLegendBitmaps } from '../../lib/engine/legend-extractor'
import { templateRanges } from '../../lib/codemirror/widgets'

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
				if (!codeMirror.value) return
				const { state } = codeMirror.value
				const pos = props.getPos()
				const template = templateRanges(state).find(({ nameFrom }) => nameFrom === pos)
				if (!template) return

				if (editors[props.kind].needsBitmaps) {
					const code = codeMirror.value?.state.doc.toString() ?? ''
					const extracted = extractLegendBitmaps(code)
					if (extracted.length > 0) {
						bitmaps.value = extracted
					}
					if (gamePlayerRef.value) {
						gamePlayerRef.value.extractBitmaps(code)
					}
				}

				openEditor.value = {
					kind: props.kind,
					text: state.sliceDoc(template.from, template.to),
					editRange: { from: template.from, to: template.to },
				}
			}}
		>
			<span class={styles.label}>{label}</span>
			<Icon />
			{props.kind === 'bitmap' && <BitmapPreview text={props.text} class={styles.bitmapPreview} />}
		</button>
	)
}
