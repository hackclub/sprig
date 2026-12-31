import type * as Y from 'yjs'

interface UndoableModel {
	undo: () => void | Promise<void>
	redo: () => void | Promise<void>
}

/** Command palette and the context menu call the model's undo, not our keybindings */
export const shareUndo = (model: UndoableModel, undoManager: Y.UndoManager) => {
	const undo = model.undo.bind(model)
	const redo = model.redo.bind(model)
	model.undo = () => { undoManager.undo() }
	model.redo = () => { undoManager.redo() }
	return {
		dispose() {
			model.undo = undo
			model.redo = redo
		}
	}
}
