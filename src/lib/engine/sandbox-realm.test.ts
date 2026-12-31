import { expect, test } from 'vitest'
import { freezeMessagePort } from './sandbox-realm'

test('the runner port and its prototype are frozen before game execution', () => {
	const prototype = {}
	const port = {} as MessagePort
	freezeMessagePort(port, prototype)
	expect(Object.isFrozen(prototype)).toBe(true)
	expect(Object.isFrozen(port)).toBe(true)
})
