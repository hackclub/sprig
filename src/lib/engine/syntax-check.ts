import * as Babel from '@babel/standalone'
import { baseEngine } from '../../../engine/src/base'
import { BuildDuplicateFunctionDetector, dissallowBackticksInDoubleQuotes } from '../custom-babel-transforms'

export interface SyntaxProblem {
	message: string
	/** 1-based */
	line: number
	/** 0-based */
	column: number
}

const position = /\((\d+):(\d+)\)/
// Everything runGame passes to the game
const engineApiKeys = [
	...Object.keys(baseEngine().api),
	'setLegend', 'onInput', 'afterInput', 'playTune', 'getState', 'setTimeout', 'setInterval', 'console'
]

/** Checks code the same way running it does, but without executing or generating anything. */
export const checkSyntax = (code: string): SyntaxProblem | null => {
	try {
		Babel.transform(code, {
			plugins: [BuildDuplicateFunctionDetector(engineApiKeys), dissallowBackticksInDoubleQuotes],
			code: false
		})
		return null
	} catch (error: any) {
		const summary = String(error?.message ?? error).split('\n')[0]!.replace(/^unknown( file)?: /, '')
		const match = summary.match(position)
		return {
			message: summary.replace(/\s*(at )?\(\d+:\d+\)\.?\s*$/, ''),
			line: error?.loc?.line ?? Number(match?.[1] ?? 1),
			column: error?.loc?.column ?? Number(match?.[2] ?? 0)
		}
	}
}
