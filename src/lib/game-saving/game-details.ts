import { parser } from '@lezer/javascript'
import { hasSafeImageDimensions, maxThumbnailBytes } from '../utils/image'
export { hasSafeImageDimensions, maxThumbnailBytes, maxThumbnailDimension, maxThumbnailPixels } from '../utils/image'

/** What the comment at the top of every game in the gallery says. The review bot turns down games without it. */
export interface GameDetails {
	title: string
	author: string
	description: string
	tags: string[]
	/** YYYY-MM-DD */
	addedOn: string
}

const fields = ['title', 'author', 'description', 'tags', 'addedOn'] as const
const fieldLine = /^[\s*]*@(title|author|description|tags|addedOn):[ \t]*(.*)$/i
// From the code new games start with
const starterLines = new Set(['First time? Check out the tutorial game:', 'https://sprig.hackclub.com/gallery/getting_started'])
const maxAge = 183 * 86_400_000

export const popularTags = ['puzzle', 'endless', 'retro', 'strategy', 'action', 'multiplayer', 'maze', 'platformer', 'adventure', 'simulation', 'arcade', 'music']

const tagWords: [tag: string, words: RegExp][] = [
	['puzzle', /\b(puzzles?|sokoban|box(es)?|push(ing)?|slid(e|ing)|logic|minesweeper)\b/i],
	['maze', /\b(mazes?|labyrinth)\b/i],
	['platformer', /\b(platformer|jump(s|ing)?)\b/i],
	['multiplayer', /\b(multiplayer|(2|two)[- ]?players?|versus|1v1|pvp)\b/i],
	['endless', /\b(endless|infinite|high ?score|dodg(e|ing)|as long as you can)\b/i],
	['action', /\b(action|fight(ing)?|battle|shoot(er|ing)?|bombs?|enem(y|ies))\b/i],
	['strategy', /\b(strategy|chess|tactics|tower defen[sc]e|tic[- ]?tac)\b/i],
	['adventure', /\b(adventure|quest|rpg|dungeon|explor(e|ing))\b/i],
	['music', /\b(music|rhythm|melody|piano)\b/i],
	['simulation', /\b(simulat(or|ion)|tycoon|farm(ing)?|gravity)\b/i],
	['retro', /\b(retro|classic|8[- ]?bit)\b/i]
]

export const suggestTags = (text: string): string[] =>
	tagWords.filter(([, words]) => words.test(text)).map(([tag]) => tag).slice(0, 3)

export const cleanTag = (tag: string): string => tag.replace(/[^\p{L}\p{N} -]/gu, '').trim().replace(/\s+/g, ' ').toLowerCase()

const today = () => new Date().toISOString().slice(0, 10)

const isRecentDate = (date: string): boolean => {
	const time = Date.parse(`${date}T00:00:00Z`)
	return /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(time || 0).toISOString().slice(0, 10) === date && Math.abs(Date.now() - time) <= maxAge
}

export const allowedImageTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
const safeImageDataUrl = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/

export const isSafeThumbnailDataUrl = (value: string): boolean => safeImageDataUrl.test(value)

export const maxGameBytes = 2 * 1024 * 1024
const unsupportedBrowserApis = [
	{ name: 'document', pattern: /\bdocument\s*(?:\?\.)?(?:\.|\[)/i },
	{ name: 'window', pattern: /\bwindow\s*(?:\?\.)?(?:\.|\[)/i },
	{ name: 'alert', pattern: /\balert\s*(?:\?\.)?\(/i },
	{ name: 'fetch', pattern: /\bfetch\s*(?:\?\.)?\(/i }
]
const forbiddenIdentifiers = new Set(['document', 'window', 'alert', 'fetch', 'globalThis', 'self', 'top', 'parent', 'Function', 'eval'])

const decodeUnicodeEscapes = (code: string): string => code
	.replace(/\\u\{([0-9a-fA-F]+)\}/g, (match, hex: string) => {
		const codePoint = parseInt(hex, 16)
		return codePoint >= 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match
	})
	.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
	.replace(/\\x([0-9a-fA-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))

interface JsComment {
	from: number
	to: number
	block: boolean
}

interface JsAnalysis {
	comments: JsComment[]
	identifiers: string[]
	ok: boolean
}

/** Lezer handles LF and CR continuations but not CRLF; map normalized offsets back to the source. */
const parsingText = (code: string): { text: string, mapOffset: (offset: number) => number } => {
	if (!code.includes('\r\n')) return { text: code, mapOffset: offset => offset }
	const text = code.replace(/\r\n/g, '\n')
	const offsets = new Uint32Array(text.length + 1)
	let source = 0
	let normalized = 0
	while (source < code.length) {
		offsets[normalized] = source
		if (code[source] === '\r' && code[source + 1] === '\n') source += 2
		else source++
		normalized++
	}
	offsets[normalized] = source
	return { text, mapOffset: offset => offsets[offset] ?? code.length }
}

/** Uses the JavaScript grammar rather than guessing where comments and identifiers are. */
const analyzeJs = (code: string): JsAnalysis => {
	const comments: JsComment[] = []
	const identifiers: string[] = []
	try {
		const { text, mapOffset } = parsingText(code)
		parser.parse(text).iterate({
			enter(node) {
				const from = mapOffset(node.from)
				const to = mapOffset(node.to)
				if (node.name === 'LineComment' || node.name === 'BlockComment') {
					comments.push({ from, to, block: node.name === 'BlockComment' })
				} else if (node.name === 'VariableName') {
					identifiers.push(code.slice(from, to))
				}
			}
		})
		return { comments, identifiers, ok: true }
	} catch {
		// Fail closed for publish checks: leaving the source intact cannot hide an API.
		return { comments: [], identifiers: [], ok: false }
	}
}

/** Safe ASCII filename slug matching auto-triage's /^[a-zA-Z0-9_-]+\.js$/, or null if unsafe/empty */
export const gameFileSlug = (title: string): string | null => {
	const trimmed = title.trim()
	if (!trimmed || trimmed.startsWith('.') || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..') || /[\x00-\x1f\x7f]/.test(trimmed)) return null
	const slug = trimmed.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9_-]/g, '').replace(/-+/g, '-').replace(/^[-_]+|[-_]+$/g, '')
	return slug || null
}

/** Strips actual comment nodes, leaving strings, regexes and templates intact. */
const stripJsComments = (code: string, analysis = analyzeJs(code)): string => {
	if (!analysis.ok) return code
	let out = ''
	let last = 0
	for (const comment of analysis.comments) {
		if (comment.from < last) continue
		out += code.slice(last, comment.from)
		last = comment.to
	}
	return out + code.slice(last)
}

/** Checks the same code limits auto-triage enforces before opening a PR */
export const checkGameCodeForPublish = (code: string): string[] => {
	const issues: string[] = []
	const bytes = code.length > maxGameBytes ? code.length : new TextEncoder().encode(code).byteLength
	if (bytes > maxGameBytes) {
		issues.push(`Your game is ${(bytes / 1024 / 1024).toFixed(2)} MB. Auto-review caps game files at 2 MB.`)
		return issues
	}
	const analysis = analyzeJs(code)
	if (!analysis.ok) {
		// Fail closed: if the parser cannot analyze the code, do not guess with regexes.
		issues.push('Auto-review could not analyze your code. Check for syntax errors and try again.')
		return issues
	}
	const stripped = decodeUnicodeEscapes(stripJsComments(code, analysis))
	const found = new Set(unsupportedBrowserApis.filter(({ pattern }) => pattern.test(stripped)).map(({ name }) => name))
	for (const identifier of analysis.identifiers) {
		const name = decodeUnicodeEscapes(identifier)
		if (forbiddenIdentifiers.has(name)) found.add(name)
	}
	if (found.size > 0) {
		issues.push(`Auto-review blocks browser APIs in games (${[...found].join(', ')}). Remove them before publishing.`)
	}
	return issues
}

/** Formats the PR description in the exact structure auto-triage parses */
export const formatPullRequestBody = ({ author, description, howToPlay }: Pick<PublishForm, 'author' | 'description' | 'howToPlay'>): string =>
	`### Author name\nAuthor: ${oneLine(author)}\n\n### About your game\n\n**What is your game about?**\n${description.trim()}\n\n**How do you play your game?**\n${howToPlay.trim()}`

/** Finds real block comments, ignoring comment-like text inside strings, regexes or templates. */
const blockComments = (code: string): { from: number, to: number, body: string }[] => {
	const analysis = analyzeJs(code)
	if (!analysis.ok) return []
	return analysis.comments.filter(comment => comment.block && code.slice(comment.to - 2, comment.to) === '*/')
		.map(comment => ({ from: comment.from, to: comment.to, body: code.slice(comment.from + 2, comment.to - 2) }))
}

/** Finds the comment with the details, and splits it into those and everything else it says */
const findHeader = (code: string) => {
	for (const comment of blockComments(code)) {
		const values: Partial<Record<string, string>> = {}
		const rest: string[] = []
		let current: string | undefined
		for (const line of comment.body.split(/\r?\n/)) {
			const [, name, value] = line.match(fieldLine) ?? []
			const text = line.replace(/^\s*\*+ ?/, '').trimEnd()
			if (name) {
				current = fields.find(field => field.toLowerCase() === name.toLowerCase())!
				values[current] ??= value!.trim()
			} else if (current === 'description' && text.trim() && !text.trim().startsWith('@')) values.description = `${values.description} ${text.trim()}`.trim()
			else {
				current = undefined
				if (!starterLines.has(text.trim())) rest.push(text)
			}
		}
		if (Object.keys(values).length) return { from: comment.from, to: comment.to, values, rest: rest.join('\n').trim() }
	}
	return null
}

/** The details already in the code. Leaves out what's only there as an example. */
export const readDetails = (code: string): Partial<GameDetails> => {
	const values = findHeader(code)?.values
	if (!values) return {}
	const title = values.title ?? ''
	if (/^getting[_ ]started$/i.test(title)) return {}
	const tags = [...(values.tags ?? '').matchAll(/'([^']*)'|"([^"]*)"/g)]
		.map(match => cleanTag(match[1] ?? match[2]!))
		.filter(tag => tag && !['tag1', 'tag2', 'example', 'another-example'].includes(tag))
	return {
		...title && !/^(template|my game)$/i.test(title) ? { title } : {},
		...values.author && !/^my name$|leo,\s*edits/i.test(values.author) ? { author: values.author } : {},
		...values.description && !/short description about the game/i.test(values.description) ? { description: values.description } : {},
		...tags.length ? { tags } : {},
		...isRecentDate(values.addedOn ?? '') ? { addedOn: values.addedOn! } : {}
	}
}

// One line each, and nothing that could end the comment. Taking the */ out could leave a new one behind, like in **//
const oneLine = (text: string) => text.replaceAll('*/', '* /').replace(/\s+/g, ' ').trim()

export const formatDetails = ({ title, author, description, tags, addedOn }: GameDetails): string => `/*
@title: ${oneLine(title)}
@author: ${oneLine(author)}
@description: ${oneLine(description)}
@tags: [${tags.map(tag => `'${cleanTag(tag)}'`).join(', ')}]
@addedOn: ${isRecentDate(addedOn) ? addedOn : today()}
*/`

/**
 * The change that puts the details at the top of the code, instead of any that were there.
 * Other text from that comment gets its own, because the review bot would read it as part of the date.
 */
export const detailsEdit = (code: string, details: GameDetails): { range: { from: number, to: number }, text: string } => {
	const header = formatDetails(details)
	const old = findHeader(code)
	if (!old) return { range: { from: 0, to: code.length - code.trimStart().length }, text: `${header}\n\n` }
	const before = code.slice(0, old.from).trim()
	return {
		range: { from: 0, to: old.to },
		text: [header, before, old.rest && `/*\n${old.rest}\n*/`].filter(Boolean).join('\n\n')
	}
}

export interface PublishForm extends GameDetails {
	howToPlay: string
	/** As a data: URL */
	thumbnail: string | null
	/** Until someone picks their own, tags follow what the game is called and about */
	tagsPicked: boolean
}

export type FormProblems = Partial<Record<'title' | 'author' | 'description' | 'howToPlay' | 'tags' | 'thumbnail', string>>

/** Wait until the editor has code, so Publish cannot start from an empty document. */
export const readyPublishForm = (code: string | undefined, gameName: string, username: string): PublishForm | null =>
	code === undefined ? null : fillForm(code, gameName, username)

export const fillForm = (code: string, gameName: string, username: string): PublishForm => {
	const known = readDetails(code)
	const title = gameName.trim() || known.title || ''
	const description = known.description ?? ''
	return {
		title,
		author: known.author ?? username,
		description,
		tags: known.tags ?? suggestTags(`${title} ${description}`),
		tagsPicked: !!known.tags,
		addedOn: known.addedOn ?? today(),
		howToPlay: '',
		thumbnail: null
	}
}

/** The same things the review bot looks for */
export const checkForm = ({ title, author, description, tags, howToPlay }: PublishForm): FormProblems => ({
	...!oneLine(title) ? { title: 'Give your game a name.' }
		: /^(getting[_ ]started|template|my game)$/i.test(title.trim()) ? { title: 'Pick a name of your own.' }
		: !gameFileSlug(title) ? { title: "Use a name with letters or numbers (no slashes, '..' or leading dot)." } : {},
	...!oneLine(author) ? { author: 'Add your name or a nickname.' }
		: /^my name$|leo,\s*edits/i.test(author.trim()) ? { author: 'Use your own name or a nickname.' } : {},
	...!oneLine(description) ? { description: 'Say what your game is about. One sentence is enough.' } : {},
	...!tags.length ? { tags: 'Pick at least one tag.' } : {},
	...!howToPlay.trim() ? { howToPlay: 'Say which buttons to press and what they do.' } : {}
})

/** The keys a game listens to, in the order they show up */
export const usedKeys = (code: string): string[] =>
	[...new Set([...code.matchAll(/\bonInput\(\s*["'`]([wasdijkl])["'`]/g)].map(match => match[1]!.toUpperCase()))]
