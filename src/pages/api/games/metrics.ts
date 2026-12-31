import type { APIContext } from 'astro'
import metrics from "../../../../metrics"
import { isSameOriginRequest } from '../../../lib/utils/request'

const metricName = /^[a-zA-Z0-9_.-]{1,100}$/

export async function POST({ request }: APIContext) {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	try {
		const { metric, value, type } = await request.json()
		if (typeof metric !== 'string' || !metricName.test(metric)) return new Response('Invalid metric name', { status: 400 })
		const numericValue = value === undefined ? 1 : value
		if (typeof numericValue !== 'number' || !Number.isFinite(numericValue) || numericValue < 0 || numericValue > 1_000_000_000)
			return new Response('Invalid metric value', { status: 400 })

		if (type === 'increment') {
			if (numericValue <= 0) return new Response('Invalid metric value', { status: 400 })
			metrics.increment(metric, numericValue)
		} else if (type === 'timing') {
			metrics.timing(metric, numericValue)
		} else {
			return new Response('Invalid metric type', { status: 400 })
		}
		return new Response('Metric sent', { status: 200, headers: { 'Cache-Control': 'no-store' } })
	} catch (error) {
		console.error('Error sending metric:', error)
		return new Response('Failed to send metric', { status: 500 })
	}
}
