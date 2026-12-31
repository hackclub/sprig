import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { DEFAULT_FALLBACK_PNG_BASE64, generateImageJson } from './thumbnail'

test('thumbnail generation never executes game source', async () => {
	const directory = await mkdtemp(join(tmpdir(), 'sprig-thumbnail-'))
	const marker = join(directory, 'executed')
	const outputPath = join(directory, 'game.json')
	try {
		await generateImageJson({
			name: 'game',
			gameContentString: `process.getBuiltinModule("fs").writeFileSync(${JSON.stringify(marker)}, "executed")`,
			imagePath: join(directory, 'missing.png'),
			outputPath
		})
		const thumbnail = JSON.parse(await readFile(outputPath, 'utf8'))
		expect(thumbnail.kind).toBe('png')
		expect(thumbnail.data.length).toBeGreaterThan(0)
		await expect(readFile(marker, 'utf8')).rejects.toThrow()
	} finally {
		await rm(directory, { recursive: true, force: true })
	}
})

test('disguised SVG and oversized inputs fall back without decoding', async () => {
	const directory = await mkdtemp(join(tmpdir(), 'sprig-thumbnail-'))
	const imagePath = join(directory, 'game.png')
	const outputPath = join(directory, 'game.json')
	try {
		await writeFile(imagePath, '<svg xmlns="http://www.w3.org/2000/svg" width="100000" height="100000"><script>alert(1)</script></svg>')
		await generateImageJson({ name: 'game', imagePath, outputPath })
		expect(JSON.parse(await readFile(outputPath, 'utf8')).data).toBe(DEFAULT_FALLBACK_PNG_BASE64)

		await writeFile(imagePath, Buffer.alloc(5 * 1024 * 1024 + 1))
		await generateImageJson({ name: 'game', imagePath, outputPath })
		expect(JSON.parse(await readFile(outputPath, 'utf8')).data).toBe(DEFAULT_FALLBACK_PNG_BASE64)
	} finally {
		await rm(directory, { recursive: true, force: true })
	}
})

test('a supplied PNG is still used without reading game source', async () => {
	const directory = await mkdtemp(join(tmpdir(), 'sprig-thumbnail-'))
	const imagePath = join(directory, 'game.png')
	const outputPath = join(directory, 'game.json')
	try {
		// A real 1×1 PNG is re-encoded, rather than trusted because of its extension.
		const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIABQABNjN9GQAAAAlwSFlzAAAWJQAAFiUBSVIk8AAAAA0lEQVQI12P4z8BQDwAEgAF/QualzQAAAABJRU5ErkJggg==', 'base64')
		await writeFile(imagePath, png)
		await generateImageJson({ name: 'game', imagePath, outputPath })
		const thumbnail = JSON.parse(await readFile(outputPath, 'utf8'))
		expect(thumbnail.kind).toBe('png')
		expect(Buffer.from(thumbnail.data, 'base64').subarray(1, 4).toString()).toBe('PNG')
	} finally {
		await rm(directory, { recursive: true, force: true })
	}
})
