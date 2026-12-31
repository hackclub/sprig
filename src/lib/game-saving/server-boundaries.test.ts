import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('browser GitHub and captcha modules contain no server credentials', () => {
	expect(read('./github.ts')).not.toContain('process.env')
	expect(read('./github.ts')).not.toContain('GITHUB_CLIENT_SECRET')
	expect(read('../recaptcha.ts')).not.toContain('process.env')
	expect(read('../recaptcha.ts')).not.toContain('RECAPTCHA_API_KEY')
})

test('credential exchange and assessment live in server-only modules', () => {
	expect(read('./github-oauth.ts')).toContain('GITHUB_CLIENT_SECRET')
	expect(read('../recaptcha-server.ts')).toContain('RECAPTCHA_API_KEY')
})
