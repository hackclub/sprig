import { editor as monacoEditor, type IDisposable, KeyCode, KeyMod, languages, Range } from 'monaco-editor/editor'
import type { FromTo } from '../editor/code-editor'
import { isTemplateIntact, openTemplate, type TemplateRange, updateOpenTemplate } from '../editor/templates'
import { type EditorKind, openEditor } from '../state'
import { parseModel } from './parse'
import { colorSwatch, spriteClass, spriteImage, swatchClass, templateDimensions } from './thumbnails'

type Model = monacoEditor.ITextModel

const { InjectedTextCursorStops, MouseTargetType, TrackedRangeStickiness } = monacoEditor

const buttonClass = 'sprig-template'
// How long after a change a new one still belongs to the same undo step
const undoGroupTime = 500

const icons: Record<EditorKind, string> = {
	bitmap: 'codicon-symbol-color',
	map: 'codicon-map',
	sequencer: 'codicon-music',
	palette: 'codicon-symbol-color'
}

export const rangeOf = (model: Model, { from, to }: FromTo): Range =>
	Range.fromPositions(model.getPositionAt(from), model.getPositionAt(to))

const offsetsOf = (model: Model, range: Range): FromTo => ({
	from: model.getOffsetAt(range.getStartPosition()),
	to: model.getOffsetAt(range.getEndPosition())
})

const maxImagePreviews = 256

/** What to show in front of a template's name: the sprite or color itself if it has one */
const preview = ({ kind }: TemplateRange, text: string, allowImage = true): monacoEditor.InjectedTextOptions => {
	const image = allowImage && kind === 'bitmap' ? spriteClass(text) : allowImage && kind === 'palette' ? swatchClass(text) : null
	return {
		content: image ? '\xa0\xa0' : '\xa0',
		inlineClassName: image ? `${buttonClass} sprig-image ${image}` : `${buttonClass} sprig-icon codicon ${icons[kind]}`,
		inlineClassNameAffectsLetterSpacing: true,
		cursorStops: InjectedTextCursorStops.None
	}
}

const decorate = (model: Model): monacoEditor.IModelDeltaDecoration[] => {
	const { templates, read } = parseModel(model)
	const imageTemplates = new Set(templates.slice(0, maxImagePreviews))
	return templates.map(template => ({
		range: rangeOf(model, { from: template.nameFrom, to: template.nameTo }),
		options: {
			stickiness: TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
			inlineClassName: buttonClass,
			inlineClassNameAffectsLetterSpacing: true,
			before: preview(template, read(template.from, template.to), imageTemplates.has(template))
		}
	}))
}

const templateAt = (model: Model, offset: number): TemplateRange | undefined =>
	parseModel(model).templates.find(({ nameFrom, to }) => nameFrom <= offset && offset <= to + 1)

const isOnButton = ({ target }: monacoEditor.IEditorMouseEvent): boolean =>
	target.type === MouseTargetType.CONTENT_TEXT && !!target.element?.classList.contains(buttonClass)

export const registerTemplateHover = () => languages.registerHoverProvider('javascript', {
	provideHover(model, position) {
		const { templates, read } = parseModel(model)
		const offset = model.getOffsetAt(position)
		const template = templates.find(({ nameFrom, nameTo }) => nameFrom <= offset && offset <= nameTo)
		if (!template) return null
		const range = rangeOf(model, { from: template.nameFrom, to: template.nameTo })
		const text = read(template.from, template.to)

		if (template.kind === 'bitmap') {
			const image = spriteImage(text, 8)
			const size = templateDimensions(text)
			const contents: { value: string }[] = []
			if (image) contents.push({ value: `![Sprite](${image})` })
			if (size) contents.push({ value: size.uneven ? `**${size.width}×${size.height} bitmap** (rows have different widths)` : `**${size.width}×${size.height} bitmap**` })
			return contents.length ? { range, contents } : null
		}
		if (template.kind === 'map') {
			const size = templateDimensions(text)
			if (!size) return null
			return { range, contents: [{ value: size.uneven ? `**${size.width}×${size.height} map** (rows have different widths)` : `**${size.width}×${size.height} map**` }] }
		}
		if (template.kind === 'palette') {
			const swatch = colorSwatch(text)
			if (!swatch) return null
			const label = text === '.' ? 'transparent' : `\`${swatch.hex}\``
			return { range, contents: [{ value: `![Color](${swatch.image}) **color \`${text}\`** — ${label}` }] }
		}
		return null
	}
})

export interface Templates extends IDisposable {
	/** Writes back a change from the open sprite, map, tune or color editor */
	replace(range: FromTo, text: string): void
}

/** Turns the name of every sprite, map, tune and color into a button that opens its editor */
export const showTemplates = (editor: monacoEditor.IStandaloneCodeEditor, model: Model): Templates => {
	const buttons = editor.createDecorationsCollection(decorate(model))
	const openRange = editor.createDecorationsCollection()
	const onTemplate = editor.createContextKey<boolean>('sprigOnTemplate', false)
	let replacing = false
	let lastReplaced = 0
	let pressed: TemplateRange | undefined
	let decorateFrame = 0

	const scheduleDecorate = () => {
		if (decorateFrame) return
		decorateFrame = requestAnimationFrame(() => {
			decorateFrame = 0
			if (!model.isDisposed()) buttons.set(decorate(model))
		})
	}

	const read = (from: number, to: number) => model.getValueInRange(rangeOf(model, { from, to }))
	const open = (template: TemplateRange | undefined) => template && openTemplate(model.getValue(), template)

	const onClick = () => {
		// Dragging to select text shouldn't open anything
		if (editor.getSelection()?.isEmpty()) open(pressed)
		pressed = undefined
	}
	editor.getContainerDomNode().addEventListener('click', onClick)

	const disposables = [
		model.onDidChangeContent(() => {
			scheduleDecorate()
			const open = openEditor.peek()
			if (replacing || !open) return
			const range = openRange.getRange(0)
			const offsets = range && offsetsOf(model, range)
			updateOpenTemplate(offsets && isTemplateIntact(offsets, read, open.kind) ? offsets : null, read)
		}),
		editor.onDidChangeCursorPosition(({ position }) => onTemplate.set(!!templateAt(model, model.getOffsetAt(position)))),
		editor.onMouseDown(event => {
			const { leftButton, shiftKey, altKey, ctrlKey, metaKey } = event.event
			const plainClick = leftButton && !shiftKey && !altKey && !ctrlKey && !metaKey
			pressed = plainClick && isOnButton(event) ? templateAt(model, model.getOffsetAt(event.target.position!)) : undefined
		}),
		editor.addAction({
			id: 'sprig.editTemplate',
			label: 'Edit sprite, map, tune or color',
			keybindings: [KeyMod.Alt | KeyCode.Enter],
			precondition: 'sprigOnTemplate',
			contextMenuGroupId: '1_modification',
			contextMenuOrder: 0,
			run: () => open(templateAt(model, model.getOffsetAt(editor.getPosition()!)))
		})
	]

	const stopTracking = openEditor.subscribe(value => {
		if (!value) return openRange.clear()
		openRange.set([{
			range: rangeOf(model, value.editRange),
			options: { stickiness: TrackedRangeStickiness.AlwaysGrowsWhenTypingAtEdges }
		}])
	})

	return {
		replace(range, text) {
			const before = read(range.from, range.to)
			const shortest = Math.min(before.length, text.length)
			let start = 0
			while (start < shortest && before[start] === text[start]) start++
			let end = 0
			while (end < shortest - start && before[before.length - 1 - end] === text[text.length - 1 - end]) end++

			const now = Date.now()
			if (now - lastReplaced > undoGroupTime) editor.pushUndoStop()
			lastReplaced = now
			replacing = true
			// Changing only the pixels that differ keeps folds and other people's cursors in place
			editor.executeEdits('sprig-template', [{
				range: rangeOf(model, { from: range.from + start, to: range.to - end }),
				text: text.slice(start, text.length - end)
			}])
			replacing = false
		},
		dispose() {
			cancelAnimationFrame(decorateFrame)
			stopTracking()
			editor.getContainerDomNode().removeEventListener('click', onClick)
			for (const disposable of disposables) disposable.dispose()
			buttons.clear()
			openRange.clear()
		}
	}
}
