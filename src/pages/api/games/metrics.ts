import type { APIContext } from 'astro'
import metrics from "../../../../metrics"
import { getSession } from '../../../lib/game-saving/account'
import { isSameOriginRequest } from '../../../lib/utils/request'
import { createRateLimiter } from '../../../lib/utils/rate-limit'

const metricName = /^github_(?:auth_popup|publish)\.[a-z0-9_.-]{1,80}$/
const metricLimiter = createRateLimiter({ limit: 120, windowMs: 60_000 })

export async function POST({ request, cookies }: APIContext) {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	const session = await getSession(cookies)
	if (!session) return new Response('Unauthorized', { status: 401 })
	try {
		const { metric, value, type } = await request.json()
		if (typeof metric !== 'string' || !metricName.test(metric)) return new Response('Invalid metric name', { status: 400 })
		const numericValue = value === undefined ? 1 : value
		if (typeof numericValue !== 'number' || !Number.isFinite(numericValue) || numericValue < 0 || numericValue > 1_000_000_000)
			return new Response('Invalid metric value', { status: 400 })
		if (type !== 'increment' && type !== 'timing') return new Response('Invalid metric type', { status: 400 })
		if (type === 'increment' && numericValue <= 0) return new Response('Invalid metric value', { status: 400 })
		if (!metricLimiter.allow(session.user.id)) return new Response('Too many metrics. Try again later.', { status: 429 })

		if (type === 'increment') metrics.increment(metric, numericValue)
		else metrics.timing(metric, numericValue)
		return new Response('Metric sent', { status: 200, headers: { 'Cache-Control': 'no-store' } })
	} catch (error) {
		console.error('Error sending metric:', error)
		return new Response('Failed to send metric', { status: 500 })
	}
}
