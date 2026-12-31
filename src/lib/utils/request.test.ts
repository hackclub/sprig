import { expect, test } from 'vitest'
import { getClientIp } from './request'

const requestWithHeaders = (headers: Record<string, string>) => new Request('https://sprig.hackclub.com', { headers })

test('client IP extraction prefers the platform real-IP header', () => {
	const request = requestWithHeaders({ 'x-real-ip': '192.0.2.1', 'x-forwarded-for': '198.51.100.1, 192.0.2.2' })
	expect(getClientIp(request)).toBe('192.0.2.1')
})

test('client IP extraction uses the last forwarded address and a fallback', () => {
	expect(getClientIp(requestWithHeaders({ 'x-forwarded-for': '198.51.100.1, 192.0.2.2 ' }))).toBe('192.0.2.2')
	expect(getClientIp(requestWithHeaders({}))).toBe('unknown')
})
