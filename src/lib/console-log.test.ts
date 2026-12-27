import { expect, test } from 'vitest'
import { appendError, appendLogs, maxErrors, maxLogEntries, type LogEntry } from './console-log'

const entry = (text: string, line = 1): LogEntry => ({ args: [text], nums: [line, 1], isErr: false })

test('merges repeated logs', () => {
	const log = appendLogs([], [entry('a'), entry('a'), entry('b'), entry('a'), entry('a', 2)])
	expect(log.map(({ args, count }) => [args[0], count])).toEqual([['a', 2], ['b', undefined], ['a', undefined], ['a', undefined]])
	expect(appendLogs(log.slice(0, 1), [entry('a')])[0]!.count).toBe(3)
})

test('keeps only the newest logs', () => {
	const log = appendLogs([], Array.from({ length: maxLogEntries + 5 }, (_, i) => entry(String(i))))
	expect(log).toHaveLength(maxLogEntries)
	expect(log.at(-1)!.args).toEqual([String(maxLogEntries + 4)])
})

test('reports each error once and stops at the limit', () => {
	const error = (description: string) => ({ raw: null, description })
	expect(appendError([error('a')], error('a'))).toHaveLength(1)
	const full = Array.from({ length: maxErrors }, (_, i) => error(String(i)))
	expect(appendError(full, error('new'))).toBe(full)
})
