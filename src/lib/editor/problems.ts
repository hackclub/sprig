import { codeEditor, cursorInfo, type Problem, problems, problemsOpen } from '../state'

const isAfter = (a: Pick<Problem, 'line' | 'column'>, b: Pick<Problem, 'line' | 'column'>) =>
	a.line > b.line || (a.line === b.line && a.column > b.column)

/** Starts over after the last one. Expects the problems in the order they're in the code. */
export const nextProblem = (all: Problem[], cursor: Pick<Problem, 'line' | 'column'>, backwards: boolean): Problem | undefined => backwards
	? all.findLast(problem => isAfter(cursor, problem)) ?? all.at(-1)
	: all.find(problem => isAfter(problem, cursor)) ?? all[0]

export const goToProblem = (backwards = false): void => {
	const problem = nextProblem(problems.value, cursorInfo.value, backwards)
	if (!problem) return
	problemsOpen.value = true
	codeEditor.value?.goToLine(problem.line, problem.column)
}
