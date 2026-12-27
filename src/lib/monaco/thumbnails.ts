import { palette } from '../../../engine/src/base'
import { bitmapTextToImageData } from '../../../engine/src/image-data/bitmap'

const colors = new Map(palette)

/** The engine throws on sprites that are halfway through being typed, so check first */
export const isDrawable = (text: string): boolean => {
	const rows = text.trim().split('\n').map(row => row.trim())
	return rows[0]!.length > 0
		&& rows.every(row => row.length === rows[0]!.length)
		&& [...rows.join('')].every(pixel => colors.has(pixel))
}

/** Draws a sprite at a whole number of screen pixels per pixel, so it stays sharp */
export const spriteImage = (text: string, scale: number): string | null => {
	if (!isDrawable(text)) return null
	const data = bitmapTextToImageData('.', text)
	const small = document.createElement('canvas')
	small.width = data.width
	small.height = data.height
	small.getContext('2d')!.putImageData(data, 0, 0)

	const canvas = document.createElement('canvas')
	canvas.width = data.width * scale
	canvas.height = data.height * scale
	const context = canvas.getContext('2d')!
	context.imageSmoothingEnabled = false
	context.drawImage(small, 0, 0, canvas.width, canvas.height)
	return canvas.toDataURL()
}

// Monaco can only style text through class names, so every sprite and color gets its own
let sheet: CSSStyleSheet | undefined
const classNames = new Map<string, string | null>()

const classFor = (key: string, declarations: () => string | null): string | null => {
	const known = classNames.get(key)
	if (known !== undefined) return known
	const css = declarations()
	const className = css && `sprig-image-${classNames.size}`
	if (className) {
		sheet ??= document.head.appendChild(document.createElement('style')).sheet!
		sheet.insertRule(`.monaco-editor .${className} { ${css} }`)
	}
	classNames.set(key, className)
	return className
}

export const spriteClass = (text: string): string | null => classFor(`sprite ${text}`, () => {
	const image = spriteImage(text, 2)
	return image && `--image: url("${image}")`
})

export const swatchClass = (text: string): string | null => classFor(`color ${text}`, () => {
	const color = colors.get(text)
	return color ? `--image: linear-gradient(rgba(${color.join(', ')}) 0 0)` : null
})
