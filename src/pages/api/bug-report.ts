import type { APIRoute } from "astro"
import { getFullSession } from '../../lib/game-saving/account'
import { isSameOriginRequest } from '../../lib/utils/request'
import { maxSprigSourceBytes } from '../../lib/utils/github-raw'

const reportWindowMs = 60 * 60 * 1000
const maxReportsPerWindow = 20
let reportWindow = { startedAt: 0, count: 0 }

const allowReport = (): boolean => {
	const now = Date.now()
	if (now - reportWindow.startedAt > reportWindowMs) reportWindow = { startedAt: now, count: 0 }
	reportWindow.count++
	return reportWindow.count <= maxReportsPerWindow
}

const textField = (value: unknown, maxLength: number): value is string =>
	typeof value === 'string' && value.length <= maxLength

export const POST: APIRoute = async ({ request, cookies }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	const session = await getFullSession(cookies)
	if (!session) return new Response('Unauthorized', { status: 401 })
	if (!allowReport()) return new Response('Too many bug reports. Try again later.', { status: 429 })

	let payload: Record<string, unknown>
	try {
		payload = await request.json()
		if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Invalid report')
		if (!textField(payload.selection, 1000) || !textField(payload.category, 100) || !textField(payload.description, 5000)) throw new Error('Invalid report fields')
		if (typeof payload.sessionLength !== 'number' || !Number.isFinite(payload.sessionLength) || payload.sessionLength < 0) throw new Error('Invalid session length')
		if (typeof payload.code !== 'string' || new TextEncoder().encode(payload.code).byteLength > maxSprigSourceBytes) throw new Error('Invalid code')
		if (JSON.stringify(payload.error).length > 100_000) throw new Error('Error log is too large')
	} catch (error) {
		return new Response(error instanceof Error ? error.message : 'Invalid report', { status: 400 })
	}

	const AIRTABLE_PAT = process.env.AIRTABLE_TOKEN
	const AIRTABLE_BASE = process.env.STUCK_AIRTABLE_BASE
	if (!AIRTABLE_PAT || !AIRTABLE_BASE) return new Response('Bug reporting is not configured', { status: 503 })
	const response = await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE}/Stuck%20Data`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${AIRTABLE_PAT}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			records: [{
				fields: {
					Selection: payload.selection,
					Email: session.user.email,
					"Error Log": JSON.stringify(payload.error),
					"Session Length": payload.sessionLength,
					Code: payload.code,
					"Bug category": payload.category,
					Description: payload.description
				}
			}]
		}),
		redirect: 'error',
		signal: AbortSignal.timeout(10_000)
	})
	if (!response.ok) return new Response('Failed to submit bug report', { status: 502 })
	return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Cache-Control': 'no-store' } })
}
