import { palette, rgbaToHex } from '../../../engine/src/base'
import { bitmapTextToImageData } from '../../../engine/src/image-data/bitmap'

const colors = new Map(palette)

export interface TemplateDimensions {
	width: number
	height: number
	uneven: boolean
}

export const templateDimensions = (text: string): TemplateDimensions | null => {
	const trimmed = text.trim()
	if (!trimmed) return null
	const rows = trimmed.split('\n').map(row => row.trim())
	const width = Math.max(...rows.map(row => row.length))
	return width > 0 ? { width, height: rows.length, uneven: rows.some(row => row.length !== width) } : null
}

/** Draws a crisp color swatch PNG for markdown hovers (with a subtle checkerboard for transparent) */
export const colorSwatch = (key: string, size = 32): { image: string, hex: string } | null => {
	const rgba = colors.get(key)
	if (!rgba) return null
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const context = canvas.getContext('2d')!
	if (rgba[3] < 255) {
		const step = size / 4
		for (let y = 0; y < 4; y++) {
			for (let x = 0; x < 4; x++) {
				context.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#d0d0d0'
				context.fillRect(x * step, y * step, step, step)
			}
		}
	}
	context.fillStyle = `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${rgba[3] / 255})`
	context.fillRect(0, 0, size, size)
	const hex = rgba[3] === 255 ? rgbaToHex(rgba).slice(0, 7) : rgbaToHex(rgba)
	return { image: canvas.toDataURL(), hex }
}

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
