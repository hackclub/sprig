import { signal } from '@preact/signals'
import type { NormalizedError } from './state'

export interface LogEntry {
	args: any[]
	nums: (number | null)[]
	isErr: boolean
	/** How many times in a row this was logged */
	count?: number
}

export const maxLogEntries = 500
export const maxErrors = 50

export const logInfo = signal<LogEntry[]>([])

const sameLog = (a: LogEntry, b: LogEntry) =>
	a.isErr === b.isErr
	&& a.nums[0] === b.nums[0]
	&& a.args.length === b.args.length
	&& a.args.every((arg, i) => arg === b.args[i])

/** Games often log every frame, so repeats are merged and old entries dropped. */
export const appendLogs = (log: LogEntry[], entries: LogEntry[]): LogEntry[] => {
	const next = log.slice()
	for (const entry of entries) {
		const last = next.at(-1)
		if (last && sameLog(last, entry)) next[next.length - 1] = { ...last, count: (last.count ?? 1) + 1 }
		else next.push(entry)
	}
	return next.slice(-maxLogEntries)
}

export const appendError = (errors: NormalizedError[], error: NormalizedError): NormalizedError[] =>
	errors.length >= maxErrors || errors.some(({ description }) => description === error.description)
		? errors
		: [...errors, error]

let pending: LogEntry[] = []

export const queueLog = (entry: LogEntry): void => {
	pending.push(entry)
	if (pending.length > maxLogEntries * 2) pending = pending.slice(-maxLogEntries)
	if (pending.length > 1) return
	setTimeout(() => {
		if (pending.length) logInfo.value = appendLogs(logInfo.peek(), pending)
		pending = []
	}, 50)
}

export const clearLogs = (): void => {
	pending = []
	logInfo.value = []
}
