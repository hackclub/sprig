import { editor as monacoEditor, type IDisposable, KeyCode, KeyMod } from 'monaco-editor/editor'
import * as Y from 'yjs'
import type { Room } from '../room'
import { applyChanges, deltaToEdits } from './room-edits'
import { shareUndo } from './room-undo'
import { rangeOf } from './templates'
import { isOversizedSource } from '../utils/github-raw'

const colorCount = 6

interface RemoteCursor {
	widget: monacoEditor.IContentWidget
	label: HTMLElement
	index: number
}

/** Shows where the others in the room are, using the same fields as CodeMirror's Yjs plugin */
const showCursors = (editor: monacoEditor.IStandaloneCodeEditor, model: monacoEditor.ITextModel, { text, awareness }: Room): IDisposable => {
	const selections = editor.createDecorationsCollection()
	const cursors = new Map<number, RemoteCursor>()

	const offsetOf = (position: unknown): number | null => {
		if (!position || typeof position !== 'object') return null
		try {
			const absolute = Y.createAbsolutePositionFromRelativePosition(Y.createRelativePositionFromJSON(position), text.doc!)
			return absolute?.type === text ? absolute.index : null
		} catch {
			return null
		}
	}

	const createCursor = (client: number): RemoteCursor => {
		const node = document.createElement('div')
		node.className = `sprig-remote-cursor sprig-remote-${client % colorCount}`
		node.style.height = `${editor.getOption(monacoEditor.EditorOption.lineHeight)}px`
		const label = node.appendChild(document.createElement('span'))
		const cursor: RemoteCursor = {
			label,
			index: 0,
			widget: {
				getId: () => `sprig-remote-cursor-${client}`,
				getDomNode: () => node,
				getPosition: () => ({
					position: model.getPositionAt(cursor.index),
					preference: [monacoEditor.ContentWidgetPositionPreference.EXACT]
				})
			}
		}
		editor.addContentWidget(cursor.widget)
		cursors.set(client, cursor)
		return cursor
	}

	let disposed = false

	const show = () => {
		if (disposed) return
		const decorations: monacoEditor.IModelDeltaDecoration[] = []
		const present = new Set<number>()
		for (const [client, state] of awareness.getStates()) {
			if (client === awareness.clientID) continue
			const anchor = offsetOf(state.cursor?.anchor)
			const head = offsetOf(state.cursor?.head)
			if (anchor === null || head === null) continue
			present.add(client)
			const cursor = cursors.get(client) ?? createCursor(client)
			cursor.index = head
			cursor.label.textContent = typeof state.user?.name === 'string' && state.user.name ? state.user.name.slice(0, 100) : 'Anonymous'
			editor.layoutContentWidget(cursor.widget)
			if (anchor !== head) decorations.push({
				range: rangeOf(model, { from: Math.min(anchor, head), to: Math.max(anchor, head) }),
				options: { className: `sprig-remote-selection sprig-remote-${client % colorCount}` }
			})
		}
		selections.set(decorations)
		for (const [client, { widget }] of cursors) {
			if (present.has(client)) continue
			editor.removeContentWidget(widget)
			cursors.delete(client)
		}
	}

	let sharePending = false
	const shareSelection = () => {
		if (sharePending) return
		sharePending = true
		// The cursor can move before the edit that moved it has reached the shared text
		queueMicrotask(() => {
			sharePending = false
			if (disposed) return
			const selection = !model.isDisposed() && editor.getSelection()
			if (!selection) return
			const at = (lineNumber: number, column: number) =>
				Y.createRelativePositionFromTypeIndex(text, model.getOffsetAt({ lineNumber, column }))
			awareness.setLocalStateField('cursor', {
				anchor: at(selection.selectionStartLineNumber, selection.selectionStartColumn),
				head: at(selection.positionLineNumber, selection.positionColumn)
			})
		})
	}

	const hasRemoteCursor = () => {
		for (const [client, state] of awareness.getStates()) {
			if (client !== awareness.clientID && state.cursor) return true
		}
		return false
	}

	awareness.on('change', show)
	const disposables = [
		editor.onDidFocusEditorText(shareSelection),
		editor.onDidChangeCursorSelection(() => { if (editor.hasTextFocus()) shareSelection() }),
		model.onDidChangeContent(() => { if (cursors.size || hasRemoteCursor()) queueMicrotask(show) })
	]
	show()

	return {
		dispose() {
			disposed = true
			awareness.off('change', show)
			awareness.setLocalStateField('cursor', null)
			for (const disposable of disposables) disposable.dispose()
			selections.clear()
			for (const { widget } of cursors.values()) editor.removeContentWidget(widget)
			cursors.clear()
		}
	}
}

/** Keeps the editor and the room's shared code the same */
export const connectRoom = (editor: monacoEditor.IStandaloneCodeEditor, model: monacoEditor.ITextModel, room: Room): IDisposable => {
	const { text, undoManager } = room
	const origin = {}
	let applyingRemote = false
	let disconnected = false
	const disconnectOversized = () => {
		if (disconnected) return
		disconnected = true
		applyingRemote = true
		model.setValue('')
		applyingRemote = false
		queueMicrotask(() => room.leave())
	}
	// Normally the model is created from the room, but keep them aligned if a caller wasn't
	const shared = text.toString()
	if (isOversizedSource(shared)) {
		disconnectOversized()
		return { dispose() { disconnected = true } }
	}
	if (model.getValue() !== shared) {
		applyingRemote = true
		model.setValue(shared)
		applyingRemote = false
	}
	undoManager.addTrackedOrigin(origin)

	const onRoomChange = (event: Y.YTextEvent, transaction: Y.Transaction) => {
		if (disconnected || transaction.origin === origin) return
		if (isOversizedSource(text.toString())) {
			disconnectOversized()
			return
		}
		const edits = deltaToEdits(event.delta)
		applyingRemote = true
		model.applyEdits(edits.map(edit => ({ range: rangeOf(model, edit), text: edit.text })))
		applyingRemote = false

		const last = edits.at(-1)
		if (transaction.origin !== undoManager || !last) return
		const shift = edits.slice(0, -1).reduce((total, { from, to, text: inserted }) => total + inserted.length - (to - from), 0)
		editor.setPosition(model.getPositionAt(last.from + shift + last.text.length))
		editor.revealPositionInCenterIfOutsideViewport(editor.getPosition()!)
	}
	text.observe(onRoomChange)

	const disposables = [
		model.onDidChangeContent(({ changes }) => {
			if (disconnected || applyingRemote) return
			if (isOversizedSource(model.getValue())) {
				disconnectOversized()
				return
			}
			applyChanges(text, changes, origin)
		}),
		// Monaco's own undo would also undo what other people wrote
		editor.addAction({
			id: 'sprig.undo',
			label: 'Undo',
			keybindings: [KeyMod.CtrlCmd | KeyCode.KeyZ],
			keybindingContext: 'editorTextFocus',
			run: () => { undoManager.undo() }
		}),
		editor.addAction({
			id: 'sprig.redo',
			label: 'Redo',
			keybindings: [KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyZ, KeyMod.CtrlCmd | KeyCode.KeyY],
			keybindingContext: 'editorTextFocus',
			run: () => { undoManager.redo() }
		}),
		shareUndo(model, undoManager),
		showCursors(editor, model, room)
	]

	return {
		dispose() {
			text.unobserve(onRoomChange)
			undoManager.removeTrackedOrigin(origin)
			for (const disposable of disposables) disposable.dispose()
		}
	}
}
