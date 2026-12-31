import { recaptchaKeyId } from './recaptcha'

interface CaptchaAssessment {
	tokenProperties: {
		valid: boolean
		hostname: string
		action: string
		createTime: string
	}
	riskAnalysis: {
		score: number
		reasons: string[]
	}
	event: {
		token: string
		siteKey: string
		expectedAction: string
	}
	name: string
}

/** Only tokens minted for these hostnames may be redeemed. */
const allowedHostnames = (process.env.RECAPTCHA_ALLOWED_HOSTNAMES ?? 'sprig.hackclub.com,editor.sprig.hackclub.com,localhost,127.0.0.1')
	.split(',')
	.map(host => host.trim().toLowerCase().replace(/\.$/, ''))
	.filter(Boolean)

/** Server-only reCAPTCHA assessment; the API key must never enter a browser bundle. */
export const assessCaptcha = async (token: string, expectedAction: string): Promise<number> => {
	const res = await fetch(`https://recaptchaenterprise.googleapis.com/v1/projects/spriggety-sprig/assessments?key=${process.env.RECAPTCHA_API_KEY}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			event: {
				token,
				siteKey: recaptchaKeyId,
				expectedAction
			}
		}),
		redirect: 'manual',
		signal: AbortSignal.timeout(10_000)
	})
	if (!res.ok) throw new Error(`Failed to get captcha score (${res.status})`)

	const assessment: CaptchaAssessment = await res.json()
	if (!assessment.tokenProperties?.valid) throw new Error('Invalid captcha token')
	const hostname = String(assessment.tokenProperties.hostname ?? '').toLowerCase().replace(/\.$/, '')
	if (!allowedHostnames.includes(hostname)) throw new Error('Captcha token was not issued for this site')
	if (assessment.event?.expectedAction !== expectedAction) throw new Error('Invalid captcha action')
	if (assessment.event?.siteKey !== recaptchaKeyId) throw new Error('Invalid captcha key')

	return assessment.riskAnalysis.score
}
