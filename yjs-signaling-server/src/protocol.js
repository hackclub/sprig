export class SignalingMessageError extends Error {}

const messageTypes = new Set(['subscribe', 'unsubscribe', 'publish', 'ping'])

/** Parses and validates one untrusted signaling message without throwing out of the socket handler. */
export const parseSignalingMessage = (input, maxBytes = 64 * 1024) => {
	const size = typeof input === 'string' ? Buffer.byteLength(input) : input.byteLength
	if (size > maxBytes) throw new SignalingMessageError('Message too large')
	let message
	try {
		message = typeof input === 'string' || Buffer.isBuffer(input) ? JSON.parse(input.toString()) : input
	} catch {
		throw new SignalingMessageError('Invalid JSON')
	}
	if (!message || typeof message !== 'object' || Array.isArray(message) || typeof message.type !== 'string' || !messageTypes.has(message.type)) {
		throw new SignalingMessageError('Invalid message type')
	}
	if (message.type === 'publish') {
		if (typeof message.topic !== 'string' || message.topic.length === 0 || message.topic.length > 256) {
			throw new SignalingMessageError('Invalid publish topic')
		}
	} else if (message.type !== 'ping') {
		const topics = message.topics ?? []
		if (!Array.isArray(topics) || topics.length > 100 || topics.some((topic) => typeof topic !== 'string' || topic.length === 0 || topic.length > 256)) {
			throw new SignalingMessageError('Invalid topics')
		}
	}
	return message
}
