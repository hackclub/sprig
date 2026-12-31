import { expect, test } from 'vitest'
import { resolveTheme } from './state'

test('the system theme follows the system, and unknown themes fall back to light', () => {
	expect(resolveTheme('system', true)).toBe('dark')
	expect(resolveTheme('system', false)).toBe('light')
	expect(resolveTheme('busker', true)).toBe('light')
	expect(resolveTheme('true', true)).toBe('light')
	expect(resolveTheme('constructor', true)).toBe('light')
	expect(resolveTheme('__proto__', true)).toBe('light')
	expect(resolveTheme('toString', false)).toBe('light')
})
