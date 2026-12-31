import { VALID_INPUTS } from '../../../engine/src/api'
import { sprigApiByName, spriteProperties } from '../editor/sprig-api'

const template = '(template: TemplateStringsArray, ...values: unknown[]): string'

/** Types of everything Sprig puts in scope, without the names or docs, which come from sprigApi */
const signatures: Record<string, string> = {
	bitmap: template,
	map: template,
	tune: template,
	color: template,
	setLegend: '(...sprites: [type: string, bitmap: string][]): void',
	setBackground: '(type: string): void',
	setMap: '(level: string): void',
	setSolids: '(types: string[]): void',
	setPushables: '(pushables: Record<string, string[]>): void',
	width: '(): number',
	height: '(): number',
	onInput: '(key: SprigButton, callback: () => void): void',
	afterInput: '(callback: () => void): void',
	getFirst: '(type: string): Sprite',
	getAll: '(type?: string): Sprite[]',
	getTile: '(x: number, y: number): Sprite[]',
	getGrid: '(): Sprite[][]',
	tilesWith: '(...types: string[]): Sprite[][]',
	addSprite: '(x: number, y: number, type: string): void',
	clearTile: '(x: number, y: number): void',
	addText: '(text: string, options?: { x?: number, y?: number, color?: string }): void',
	clearText: '(): void',
	playTune: '(tune: string, times?: number): { end(): void, isPlaying(): boolean }'
}

const spriteTypes: Record<string, string> = {
	x: 'x: number',
	y: 'y: number',
	type: 'type: string',
	dx: 'readonly dx: number',
	dy: 'readonly dy: number',
	remove: 'remove(): void'
}

const doc = (text: string) => `/** ${text.replaceAll('*/', '*\\/')} */`

export const sprigTypes = `
type SprigButton = ${VALID_INPUTS.map(key => `'${key}'`).join(' | ')}

interface Sprite {
${spriteProperties.map(({ name, description }) => `	${doc(description)}\n	${spriteTypes[name]}`).join('\n')}
}

${Object.entries(signatures).map(([name, signature]) => `${doc(sprigApiByName.get(name)!.description)}\ndeclare function ${name}${signature}`).join('\n')}

interface Console {
	log(...values: unknown[]): void
	info(...values: unknown[]): void
	warn(...values: unknown[]): void
	error(...values: unknown[]): void
	[method: string]: (...values: any[]) => void
}
/** Messages show up in the Log tab. */
declare var console: Console

/** Run code once, after a delay in milliseconds. */
declare function setTimeout(callback: (...values: any[]) => void, delay?: number, ...values: any[]): number
/** Run code over and over, with a delay in milliseconds. */
declare function setInterval(callback: (...values: any[]) => void, delay?: number, ...values: any[]): number
/** Cancel a timer started with setTimeout. */
declare function clearTimeout(timer?: number): void
/** Stop a timer started with setInterval. */
declare function clearInterval(timer?: number): void
`
