import { Thumbnail } from '../lib/thumbnail'
import { hasSafeImageDimensions, maxThumbnailBytes, maxThumbnailPixels } from '../lib/utils/image'
import sharp from 'sharp'

// Only PNG, JPEG, WebP and GIF are accepted below. Disable unrelated native decoders
// before any PR-supplied image reaches libvips.
sharp.block({ operation: [
	'VipsForeignLoadHeifFile', 'VipsForeignLoadHeifBuffer',
	'VipsForeignLoadSvgFile', 'VipsForeignLoadSvgBuffer',
	'VipsForeignLoadTiffFile', 'VipsForeignLoadTiffBuffer',
	'VipsForeignLoadVips', 'VipsForeignLoadVipsFile',
	'VipsForeignLoadPdfFile', 'VipsForeignLoadPdfBuffer',
	'VipsForeignLoadMagickFile', 'VipsForeignLoadMagickBuffer',
	'VipsForeignLoadMagick7File', 'VipsForeignLoadMagick7Buffer'
] })

import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import metrics from '../../metrics'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
export const DEFAULT_FALLBACK_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIABQABNjN9GQAAAAlwSFlzAAAWJQAAFiUBSVIk8AAAAA0lEQVQI12P4z8BQDwAEgAF/QualzQAAAABJRU5ErkJggg=='

type BunRuntime = {
	file: (path: string) => {
		arrayBuffer: () => Promise<ArrayBuffer>
		text: () => Promise<string>
	}
	write: (path: string, data: string) => Promise<unknown>
}

type GenerateImageJsonOptions = {
	name: string
	/** Retained for callers, but game source is deliberately never executed during builds. */
	gameContentString?: string
	imagePath?: string
	outputPath?: string
}

const bun = (globalThis as typeof globalThis & { Bun?: BunRuntime }).Bun

const readTextFile = async (filePath: string) => {
	if (bun) return bun.file(filePath).text()
	return readFile(filePath, 'utf8')
}

const readPngBase64File = async (filePath: string) => {
	try {
		const info = await stat(filePath)
		if (info.size > maxThumbnailBytes) return null
		const bytes = bun ? Buffer.from(await bun.file(filePath).arrayBuffer()) : await readFile(filePath)
		if (bytes.byteLength > maxThumbnailBytes) return null
		const image = sharp(bytes, { limitInputPixels: maxThumbnailPixels, pages: 1, failOn: 'error' })
		const { width = 0, height = 0, format } = await image.metadata()
		// Check the actual format before asking libvips to decode pixels. In particular,
		// an SVG or HEIF file renamed to .png must never reach those native decoders.
		if (!['png', 'jpeg', 'webp', 'gif'].includes(format ?? '') || !hasSafeImageDimensions(width, height)) return null
		const png = await image.png().toBuffer()
		return png.byteLength <= maxThumbnailBytes * 1.4 ? png.toString('base64') : null
	} catch {
		return null
	}
}

const readTextIfExists = async (filePath: string) => {
	try {
		return await readTextFile(filePath)
	} catch {
		return null
	}
}

const writeTextIfChanged = async (filePath: string, contents: string) => {
	const existing = await readTextIfExists(filePath)
	if (existing === contents) return false

	await mkdir(dirname(filePath), { recursive: true })
	if (bun) await bun.write(filePath, contents)
	else await writeFile(filePath, contents, 'utf8')
	return true
}

export const generateImageJson = async ({ name, imagePath, outputPath }: GenerateImageJsonOptions): Promise<boolean> => {
	const gameImageBase64 = await readPngBase64File(imagePath ?? resolve(__dirname, `../../games/img/${name}.png`))
	// Game submissions are untrusted. Never evaluate their source in the build process:
	// doing so would give a submission the builder's credentials and filesystem access.
	const thumbnail: Thumbnail = gameImageBase64 != null
		? { kind: 'png', data: gameImageBase64 }
		: { kind: 'png', data: DEFAULT_FALLBACK_PNG_BASE64 }

	try {
		return await writeTextIfChanged(
			outputPath ?? resolve(__dirname, `../../public/${name}.json`),
			JSON.stringify(thumbnail),
		)
	} catch {
		metrics.increment('http.errors.thumbnail_json')
		throw new Error(`Failed to write thumbnail JSON for ${name}`)
	}
}
