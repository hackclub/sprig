import { parser } from '@lezer/javascript'
import { expect, test } from 'vitest'
import { decodeString, inputKeyProblems } from './input-keys'

const read = (code: string) => (from: number, to: number) => code.slice(from, to)
const problems = (code: string) => inputKeyProblems(parser.parse(code), read(code))

test('decodes JavaScript string escapes', () => {
	expect(decodeString('\\u0077')).toBe('w')
	expect(decodeString('\\x77')).toBe('w')
	expect(decodeString('\\u{1f600}')).toBe('😀')
	expect(decodeString('\\n\\t\\\\')).toBe('\n\t\\')
})

test('accepts escaped spellings of valid input keys', () => {
	expect(problems("onInput('\\u0077', () => {})")).toEqual([])
	expect(problems('onInput("\\x77", () => {})')).toEqual([])
	expect(problems("onInput('\\u0078', () => {})")).toMatchObject([{ message: expect.stringContaining('"x"') }])
})
