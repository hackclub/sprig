import { expect, test } from 'vitest'
import { safeMigrationRedirect, serializeInlineJson } from './migration-redirect'

test('inline JSON cannot close its script element', () => {
	const serialized = serializeInlineJson({ puzzleLab: '</script><script>alert(1)</script>' })
	expect(serialized).not.toContain('</script>')
	expect(serialized).not.toContain('<script>')
	expect(JSON.parse(serialized).puzzleLab).toBe('</script><script>alert(1)</script>')
})

test('migration redirects stay on the current origin', () => {
	const base = 'https://sprig.hackclub.com/migration-redirect'
	expect(safeMigrationRedirect('/migrate?from=old#games', base)).toBe('/migrate?from=old#games')
	expect(safeMigrationRedirect('https://sprig.hackclub.com/migrate', base)).toBe('/migrate')
	expect(safeMigrationRedirect('https://attacker.example/phish', base)).toBe('/migrate')
	expect(safeMigrationRedirect('//attacker.example/phish', base)).toBe('/migrate')
	expect(safeMigrationRedirect('/\\attacker.example', base)).toBe('/migrate')
	expect(safeMigrationRedirect('javascript:alert(1)', base)).toBe('/migrate')
})
