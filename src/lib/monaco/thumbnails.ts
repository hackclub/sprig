import { palette, rgbaToHex } from '../../../engine/src/base'
import { bitmapTextToImageData } from '../../../engine/src/image-data/bitmap'

const colors = new Map(palette)

export interface TemplateDimensions {
	width: number
	height: number
	uneven: boolean
}

const maxPreviewTextLength = 65_536
const maxPreviewRows = 256
const maxPreviewColumns = 256
const maxPreviewPixels = 65_536
const maxPreviewCanvasPixels = 1_048_576
const maxPreviewCacheEntries = 128
const maxTemplateTextLength = 1_000_000
const maxTemplateRows = 4096
const maxTemplateColumns = 4096
const maxTemplateCells = 16 * 1024 * 1024

export const templateDimensions = (text: string): TemplateDimensions | null => {
	if (text.length > maxTemplateTextLength) return null
	const trimmed = text.trim()
	if (!trimmed) return null
	const rows = trimmed.split('\n').map(row => row.trim())
	if (rows.length > maxTemplateRows) return null
	let width = 0
	let cells = 0
	for (const row of rows) {
		width = Math.max(width, row.length)
		cells += row.length
		if (width > maxTemplateColumns || cells > maxTemplateCells) return null
	}
	return width > 0 ? { width, height: rows.length, uneven: rows.some(row => row.length !== width) } : null
}

/** Draws a crisp color swatch PNG for markdown hovers (with a subtle checkerboard for transparent) */
export const colorSwatch = (key: string, size = 32): { image: string, hex: string } | null => {
	if (!Number.isInteger(size) || size <= 0 || size > 128) return null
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

/** The engine throws on sprites that are halfway through being typed, so check first. */
export const isDrawable = (text: string): boolean => {
	if (text.length > maxPreviewTextLength) return false
	const trimmed = text.trim()
	if (!trimmed) return false
	const rows = trimmed.split('\n').map(row => row.trim())
	const width = rows[0]!.length
	if (rows.length > maxPreviewRows || width === 0 || width > maxPreviewColumns || rows.length * width > maxPreviewPixels) return false
	return rows.every(row => row.length === width)
		&& [...rows.join('')].every(pixel => colors.has(pixel))
}

const hasSafeCanvasSize = (width: number, height: number, scale: number): boolean =>
	Number.isInteger(scale) && scale > 0 && scale <= 8
	&& width * scale <= 2048 && height * scale <= 2048 && width * height * scale * scale <= maxPreviewCanvasPixels

/** Draws a sprite at a whole number of screen pixels per pixel, so it stays sharp. */
export const spriteImage = (text: string, scale: number): string | null => {
	if (!isDrawable(text)) return null
	const data = bitmapTextToImageData('.', text)
	if (!hasSafeCanvasSize(data.width, data.height, scale)) return null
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

// Monaco can only style text through class names. Keep a bounded LRU so untrusted
// review code cannot grow permanent stylesheets and data-URL caches without limit.
let sheet: CSSStyleSheet | undefined
const classNames = new Map<string, string | null>()
let nextClassId = 0

const evictOldestClass = () => {
	const oldestKey = classNames.keys().next().value as string | undefined
	if (oldestKey === undefined) return
	const oldest = classNames.get(oldestKey)
	if (oldest && sheet) {
		const selector = `.monaco-editor .${oldest}`
		const index = [...sheet.cssRules].findIndex(rule => (rule as CSSStyleRule).selectorText === selector)
		if (index >= 0) sheet.deleteRule(index)
	}
	classNames.delete(oldestKey)
}

const classFor = (key: string, declarations: () => string | null): string | null => {
	if (key.length > maxPreviewTextLength + 16) return null
	const known = classNames.get(key)
	if (known !== undefined) {
		// Refresh recency without regenerating the image or stylesheet rule.
		classNames.delete(key)
		classNames.set(key, known)
		return known
	}
	const css = declarations()
	const className = css ? `sprig-image-${nextClassId++}` : null
	if (classNames.size >= maxPreviewCacheEntries) evictOldestClass()
	if (className) {
		sheet ??= document.head.appendChild(document.createElement('style')).sheet!
		sheet.insertRule(`.monaco-editor .${className} { ${css} }`)
	}
	classNames.set(key, className)
	return className
}

export const spriteClass = (text: string): string | null => {
	if (text.length > maxPreviewTextLength) return null
	return classFor(`sprite ${text}`, () => {
		const image = spriteImage(text, 2)
		return image && `--image: url("${image}")`
	})
}

export const swatchClass = (text: string): string | null => classFor(`color ${text}`, () => {
	const color = colors.get(text)
	return color ? `--image: linear-gradient(rgba(${color.join(', ')}) 0 0)` : null
})
