import type { APIRoute } from 'astro'
import { isSameOriginRequest } from '../lib/utils/request'

/** JSON is data, not executable script; escaping < also prevents </script> breakouts. */
export const serializeInlineJson = (value: unknown): string => (JSON.stringify(value) ?? 'null')
	.replace(/</g, '\\u003c')
	.replace(/>/g, '\\u003e')
	.replace(/&/g, '\\u0026')
	.replace(/\u2028/g, '\\u2028')
	.replace(/\u2029/g, '\\u2029')

export const safeMigrationRedirect = (value: string | null, base: string): string => {
	if (!value) return '/migrate'
	try {
		const url = new URL(value, base)
		if (url.origin !== new URL(base).origin || url.protocol !== 'https:' && url.protocol !== 'http:') return '/migrate'
		return url.pathname + url.search + url.hash
	} catch {
		return '/migrate'
	}
}

const maxPuzzleLabBytes = 2 * 1024 * 1024

export const POST: APIRoute = async ({ request }) => {
	// This endpoint plants data that /migrate later offers to upload to the user's
	// account, so a cross-site form must not be able to set it.
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })

	let puzzleLab: string
	let redirect: string | null
	try {
		const body = await request.formData()
		const lab = body.get('puzzle-lab')
		if (typeof lab !== 'string') throw 'Invalid puzzle lab'
		if (new TextEncoder().encode(lab).byteLength > maxPuzzleLabBytes) throw 'Puzzle lab data is too large'
		puzzleLab = lab
		const target = body.get('redirect')
		if (typeof target !== 'string' && target !== null) throw 'Invalid redirect'
		redirect = typeof target === 'string' ? target : null
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}

	const destination = safeMigrationRedirect(redirect, request.url)
	return new Response(`<!doctype html>
		<html lang="en"><head><meta charset="utf-8"><title>Migration</title></head>
		<body>
			<script id="migration-data" type="application/json">${serializeInlineJson({ puzzleLab, redirect: destination })}</script>
			<script src="/migration-redirect.js"></script>
		</body></html>`, {
		status: 200,
		headers: {
			'Content-Type': 'text/html; charset=utf-8',
			'Cache-Control': 'no-store',
			'Content-Security-Policy': "default-src 'none'; script-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
			'Referrer-Policy': 'no-referrer',
			'X-Content-Type-Options': 'nosniff'
		}
	})
}
