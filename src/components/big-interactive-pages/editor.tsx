import styles from "./editor.module.css";
import CodeEditorPane from "../code-editor";
import Navbar from "../navbar-editor";
import { IoClose } from "react-icons/io5";
import {
	type Signal,
	useSignal,
	useSignalEffect,
} from "@preact/signals";
import { useEffect, useRef, useState} from "preact/hooks";
import { codeEditor, errorLog, gamePlayerRef, gameRunning, narrowPane, isNewSaveStrat, type PersistenceState, type RoomState, cleanupRef, reviewState } from "../../lib/state";
import EditorModal from "../popups-etc/editor-modal";
import DraftWarningModal from "../popups-etc/draft-warning";
import { debounce } from "throttle-debounce";
import Help from "../popups-etc/help";
import ShortcutsDialog from "../popups-etc/shortcuts-dialog";
import SplitHandle from "../design-system/split-handle";
import EditorStatus from "../editor-status";
import ProblemList from "../problem-list";
import GamePanel from "../game-panel";
import { appendError, clearLogs } from "../../lib/console-log";
import { sharedCommands, switchEngineCommand } from "../../lib/page-commands";
import { defaultExampleCode } from "../../lib/examples";
import MigrateToast from "../popups-etc/migrate-toast";
import { nanoid } from "nanoid";
import TutorialWarningModal from "../popups-etc/tutorial-warning";
import { editSessionLength, restoreTheme, continueSaving, LAST_SAVED_SESSION_ID, showSaveConflictModal } from '../../lib/state'
import SessionConflictWarningModal from '../popups-etc/session-conflict-warning-modal'
import {eotMessage, versionState} from "../../lib/upload";
import VersionWarningModal from "../popups-etc/version-warning";
import OutOfSpaceModal from "../popups-etc/out-of-space";
import RoomPasswordPopup from "../popups-etc/room-password";
import { PersistenceStateKind } from "../../lib/state";
import SandboxedGameFrame from "./sandboxed-game-frame";

let screenShakeSignal: Signal<number> | null = null;

export const onRun = async () => {
	codeEditor.value?.foldTemplates();
	if (!gamePlayerRef.value) return;

	if (cleanupRef.value) cleanupRef.value();
	errorLog.value = [];
	clearLogs();
	narrowPane.value = 'game';
	const code = codeEditor.value?.getCode() ?? "";
	gamePlayerRef.value.run(code);
	gameRunning.value = true;

	gamePlayerRef.value.focus();
	if (screenShakeSignal) {
		screenShakeSignal.value++;
	}
	setTimeout(() => {
		if (screenShakeSignal) {
			screenShakeSignal.value--;
		}
	}, 200);

	cleanupRef.value = () => gamePlayerRef.value?.stop();
};

interface EditorProps {
	persistenceState: Signal<PersistenceState>;
	roomState?: Signal<RoomState> | undefined;
	review?: {
		code?: string;
		rawUrl?: string;
		prUrl?: string;
		error?: string;
	};
	cookies: {
		outputAreaSize: number | null;
		helpAreaSize: number | null;
		hideHelp: boolean;
	};
}

// Output area is the area with the game view and help
const minOutputAreaWidth = 380;
const defaultOutputAreaWidth = 400;
const minCodeAreaWidth = 280;
const minHelpAreaHeight = 80;
const minScreenAreaHeight = 120;

const saveMemory = debounce(250, (code: string) => {
	try {
		localStorage.setItem("sprigMemory", code);
	} catch {}
});

const savePaneSize = (name: string, size: number | null) => {
	document.cookie = `${name}=${size ?? ""};path=/;max-age=${size === null ? 0 : 60 * 60 * 24 * 365}`;
};

const shouldShowConflict = (persistenceState: Signal<PersistenceState>, sessionId: string) => {
	const game = (persistenceState.value.kind === 'PERSISTED' && persistenceState.value.game !== 'LOADING') ? persistenceState.value.game : null;
	if (!game) return false;

	const lastSavedSessionInfo = localStorage.getItem(LAST_SAVED_SESSION_ID);
	const lastSavedData = lastSavedSessionInfo ? JSON.parse(lastSavedSessionInfo) : null;
	const lastSavedSessionId = lastSavedData ? lastSavedData.sessionId : null;
	const lastSavedGameId = lastSavedData ? lastSavedData.gameId : null;

	return lastSavedGameId === game.id && lastSavedSessionId !== sessionId;
};

const showConflict = () => {
	showSaveConflictModal.value = true;
	continueSaving.value = false;
};

const performSave = async (persistenceState: Signal<PersistenceState>, code: string, game: any, sessionId: string) => {
	try {
		const res = await fetch("/api/games/save", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				code,
				gameId: game.id,
				tutorialName: game.tutorialName,
				tutorialIndex: game.tutorialIndex,
			}),
		});

		if (!res.ok) throw new Error(`Error saving game: ${await res.text()}`);

		localStorage.setItem(LAST_SAVED_SESSION_ID, JSON.stringify({ sessionId: sessionId, gameId: game.id }));
		console.log('Game saved successfully.');
		return true;
	} catch (error) {
		console.error(error);
		persistenceState.value = {
			...persistenceState.value,
			cloudSaveState: "ERROR",
		} as any;
		return false;
	}
};

let lastSavePromise = Promise.resolve();
let saveQueueSize = 0;

export const saveGame = debounce(
	800,
	(persistenceState: Signal<PersistenceState>, code: string, sessionId: string) => {
		const doSave = async () => {
			const attemptSaveGame = async () => {
				const game = (persistenceState.value.kind === 'PERSISTED' && persistenceState.value.game !== 'LOADING') ? persistenceState.value.game : null;

				if (!game) return false;

				if (shouldShowConflict(persistenceState, sessionId)) {
					showConflict();
					return false;
				}

				return await performSave(persistenceState, code, game, sessionId);
			};

			while (continueSaving.value && !(await attemptSaveGame())) {
				await new Promise((resolve) => setTimeout(resolve, 2000)); // retry saving the game every 2 seconds
			}

			saveQueueSize--;
			if (
				saveQueueSize === 0 &&
				persistenceState.value.kind === PersistenceStateKind.PERSISTED
			) {
				persistenceState.value = {
					...persistenceState.value,
					cloudSaveState: "SAVED",
				};
			}
		};

		saveQueueSize++;
		lastSavePromise = (lastSavePromise ?? Promise.resolve()).then(doSave);
	}
);

export async function startSavingGame(persistenceState: Signal<PersistenceState>, roomState: Signal<RoomState> | undefined) {
	const attemptSaveGame = async () => {
		try {
			const game =
				persistenceState.value.kind === PersistenceStateKind.PERSISTED &&
				persistenceState.value.game !== "LOADING"
					? persistenceState.value.game
					: null;
			const res = await fetch("/api/games/start-saving", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					gameId: game?.id,
					tutorialName: game?.tutorialName,
					roomParticipants: roomState?.value.participants
				}),
			});
			if (!res.ok)
				throw new Error(`Error saving game: ${await res.text()}`);
			return true;
		} catch (error) {
			console.error(error);

			persistenceState.value = {
				...persistenceState.value,
				cloudSaveState: "ERROR",
			} as any;
			return false;
		}
	};
	while (!(await attemptSaveGame())) {
		await new Promise((resolve) => setTimeout(resolve, 2000));
	}
	console.log("SUCCESS SAVE")
	if (persistenceState.value.kind === PersistenceStateKind.PERSISTED)
		persistenceState.value = {
			...persistenceState.value,
			cloudSaveState: "SAVED",
		};
}

const exitTutorial = (persistenceState: Signal<PersistenceState>, sessionId: string) => {
	if (persistenceState.value.kind === PersistenceStateKind.PERSISTED) {
		delete persistenceState.value.tutorial;
		if (typeof persistenceState.value.game !== "string") {
			delete persistenceState.value.game.tutorialName;
		}
		persistenceState.value = {
			...persistenceState.value,
			stale: true,
			cloudSaveState: "SAVING",
		};
		if(isNewSaveStrat.value)
			startSavingGame(persistenceState, undefined);
		else
        	saveGame(persistenceState, codeEditor.value!.getCode(), sessionId);

	} else {
		if (persistenceState.value.kind == PersistenceStateKind.SHARED)
			delete persistenceState.value.tutorial;
	}
};

export default function Editor({ persistenceState, cookies, roomState, review }: EditorProps) {
	const outputArea = useRef<HTMLDivElement>(null);
	const latestCode = useRef<string | undefined>(undefined);
	const [sessionId] = useState(nanoid());

	useEffect(() => {
		const channel = new BroadcastChannel('session_channel');
		channel.onmessage = (event) => {
			if (event.data.type === 'SESSION_UPDATE' && event.data.sessionId !== sessionId) {
				console.log('New session detected:', event.data.sessionId);
			}
		};
		channel.postMessage({ type: 'SESSION_UPDATE', sessionId });
		return () => channel.close();
	}, [sessionId]);

	useEffect(() => {

		const handleUnload = () => {
			localStorage.removeItem(LAST_SAVED_SESSION_ID);
			console.log('Session ID removed from localStorage');
		};

		window.addEventListener('unload', handleUnload);

		return () => {
			window.removeEventListener('unload', handleUnload);
		};
	}, []);

	const outputAreaSize = useSignal(
		Math.max(
			minOutputAreaWidth,
			cookies.outputAreaSize || defaultOutputAreaWidth
		)
	);
	// null lets the game screen be as big as fits, with help filling the rest
	const helpAreaSize = useSignal<number | null>(cookies.helpAreaSize || null);
	const helpHidden = useSignal(false);
	const helpArea = useRef<HTMLDivElement>(null);
	const measuredHelpSize = useSignal(cookies.helpAreaSize || minHelpAreaHeight);
	useEffect(() => {
		if (!helpArea.current) return undefined;
		const observer = new ResizeObserver(() => {
			measuredHelpSize.value = helpArea.current?.offsetHeight ?? minHelpAreaHeight;
		});
		observer.observe(helpArea.current);
		return () => observer.disconnect();
	}, []);

	// Exit tutorial warning modal
	const showingTutorialWarning = useSignal(false);

	useEffect(() => {
		// re-intialize the value of the editing session length to since the editor was opened
		editSessionLength.value = new Date();

		restoreTheme()

	}, []);

	useEffect(() => {
		screenShakeSignal = screenShake;
	});
	useEffect(() => () => cleanupRef.value?.(), []);
	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.defaultPrevented) return;
			if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
				e.preventDefault();
				onRun();
			} else if (e.key === 'F1' || ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p')) {
				e.preventDefault();
				codeEditor.value?.showCommands();
			} else if (e.key === 'Escape' && document.activeElement instanceof HTMLIFrameElement) {
				codeEditor.value?.focus();
			}
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, []);
	// We like running games!
	const screenShake = useSignal(0);

	const onStop = async () => {
		if (cleanupRef.value) cleanupRef.value?.();
		gameRunning.value = false;
	};

	const commands = [
		{ label: "Run game", keys: "Shift+Enter", run: onRun },
		{ label: "Stop game", run: onStop },
		{ label: "Show or hide the help panel", run: () => { helpHidden.value = !helpHidden.value; } },
		...sharedCommands,
		switchEngineCommand(),
	];

	// Warn before leave
	useSignalEffect(() => {
		let needsWarning = false;
		if ([PersistenceStateKind.SHARED, PersistenceStateKind.IN_MEMORY].includes(persistenceState.value.kind)) {
			needsWarning = persistenceState.value.stale;
		} else if (
			persistenceState.value.kind === PersistenceStateKind.PERSISTED &&
			persistenceState.value.stale &&
			persistenceState.value.game !== "LOADING"
		) {
			needsWarning = persistenceState.value.cloudSaveState !== "SAVED";
		}

		if (needsWarning) {
			const onBeforeUnload = (event: BeforeUnloadEvent) => {
				event.preventDefault();
				event.returnValue = "";
				return "";
			};
			window.addEventListener("beforeunload", onBeforeUnload);
			return () =>
				window.removeEventListener("beforeunload", onBeforeUnload);
		} else {
			return () => {};
		}
	});

	// Disable native save shortcut
	useEffect(() => {
		const flushMemory = () => {
			if (persistenceState.peek().kind !== PersistenceStateKind.IN_MEMORY) return;
			const code = codeEditor.peek()?.getCode() ?? latestCode.current;
			if (code === undefined) return;
			try {
				localStorage.setItem("sprigMemory", code);
			} catch {}
		};
		window.addEventListener("pagehide", flushMemory);
		return () => {
			saveMemory.cancel();
			window.removeEventListener("pagehide", flushMemory);
		};
	}, []);
	useEffect(() => {
		if(!isNewSaveStrat.value){
			const handler = (event: KeyboardEvent) => {
				if (event.key === "s" && (event.metaKey || event.ctrlKey)) {
					event.preventDefault();
					if (!continueSaving.value) {
						continueSaving.value = true;
						saveGame(persistenceState, codeEditor.value!.getCode(), sessionId);
					}
				}
			};
			window.addEventListener("keydown", handler);
			return () => window.removeEventListener("keydown", handler);
		}
		return
	}, [continueSaving.value]);

	let initialCode = "";
	let gameId = '';
	if (
		persistenceState.value.kind === PersistenceStateKind.PERSISTED &&
		persistenceState.value.game !== "LOADING"
	){
		initialCode = persistenceState.value.game.code;
		gameId = persistenceState.value.game?.id ?? '';

	}
	else if (persistenceState.value.kind === PersistenceStateKind.SHARED)
		initialCode = persistenceState.value.code;
	else if (review?.code)
		initialCode = review.code;
	else if (persistenceState.value.kind === PersistenceStateKind.IN_MEMORY)
		initialCode = (typeof localStorage === "undefined" ? null : localStorage.getItem("sprigMemory")) ?? defaultExampleCode;
	else if (isNewSaveStrat.value && persistenceState.value.kind === PersistenceStateKind.COLLAB){
		if(typeof persistenceState.value.game !== 'string')
			// @ts-ignore
			initialCode = persistenceState.value.game.game.code;
	}
	
	// Firefox has weird tab restoring logic. When you, for example, Ctrl-Shift-T, it opens
	// a kinda broken cached version of the page. And for some reason this reverts the CM
	// state. Seems like manipulating Preact state is unpredictable, but sessionStorage is
	// saved, so we use a random token to detect if the page is being restored and force a
	// reload.
	//
	// See https://github.com/hackclub/sprig/issues/919 for a bug report this fixes.
	useEffect(() => {
		const pageId = nanoid();
		window.addEventListener("unload", () => {
			sessionStorage.setItem(pageId, pageId);
		});
		window.addEventListener("load", () => {
			if (sessionStorage.getItem(pageId)) {
				sessionStorage.removeItem("pageId");
				window.location.reload();
			}
		});
	}, [initialCode]);

	// Use the review state
	const shownReviewCode = useRef<string>();
	useEffect(() => {
		const { isReviewMode, reviewCode } = reviewState.value;
		// Only once, so switching to the other editor keeps any changes
		if (isReviewMode && reviewCode && codeEditor.value && shownReviewCode.current !== reviewCode) {
			shownReviewCode.current = reviewCode;
			codeEditor.value.setCode(reviewCode);
		}
	}, [reviewState.value.isReviewMode, reviewState.value.reviewCode, codeEditor.value]);

	return (
		roomState != undefined && persistenceState.value.kind === PersistenceStateKind.COLLAB && typeof persistenceState.value.game === 'string' 
		? 
			(<>
				<RoomPasswordPopup persistenceState={persistenceState} />
			</>) 
		:
			(
		<div class={styles.page}>
			<Navbar persistenceState={persistenceState} roomState={roomState}/>

			<div class={styles.paneSwitch} role="group" aria-label="Show">
				<button type="button" aria-pressed={narrowPane.value === 'code'} onClick={() => (narrowPane.value = 'code')}>Code</button>
				<button type="button" aria-pressed={narrowPane.value === 'game'} onClick={() => (narrowPane.value = 'game')}>Game and help</button>
			</div>

			<div class={styles.pageMain} data-pane={narrowPane.value}>
				<div className={styles.codeContainer}>
					<CodeEditorPane
						persistenceState={persistenceState}
						roomState={roomState}
						class={styles.code}
						initialCode={initialCode}
						commands={commands}
						onReady={(editor) => {
							codeEditor.value = editor;
							latestCode.current = editor.getCode();
							setTimeout(() => editor.foldTemplates(), 100); // Fold after the document is parsed (gross)
						}}
						onRun={onRun}
						onChange={() => {
							// Switching editors clears the current one while the old editor can still fire
							const code = codeEditor.value?.getCode();
							if (code === undefined) return;
							latestCode.current = code;
							// Everything that shows the save state renders again when it changes, so
							// leave it alone while it is already up to date
							const state = persistenceState.value;
							const savedToCloud = state.kind === PersistenceStateKind.PERSISTED || state.kind === PersistenceStateKind.COLLAB;
							if (savedToCloud) {
								if (!state.stale || state.cloudSaveState !== "SAVING")
									persistenceState.value = { ...state, stale: true, cloudSaveState: "SAVING" };
								if (!isNewSaveStrat.value)
									saveGame(persistenceState, code, sessionId);
							} else if (!state.stale) {
								persistenceState.value = { ...state, stale: true };
							}

							if (persistenceState.value.kind === PersistenceStateKind.IN_MEMORY) {
								saveMemory(code);
							}
						}}
					/>
					<ProblemList />
					{errorLog.value.length > 0 && (
						<div class={styles.errors} role="alert">
							<button
								type="button"
								aria-label="Dismiss errors"
								class={styles.errorClose}
								onClick={() => (errorLog.value = [])}
							>
								<IoClose />
							</button>

							{errorLog.value.map((error, i) => (
								<div key={`${i}-${error.description}`}>
									{error.description}
									{error.line ? (
										<button type="button" class={styles.errorLine} onClick={() => codeEditor.value?.goToLine(error.line!)}>
											Go to line {error.line}
										</button>
									) : null}
								</div>
							))}
						</div>
					)}
				</div>

				<SplitHandle
					orientation="vertical"
					label="Resize code and game"
					value={outputAreaSize.value}
					min={minOutputAreaWidth}
					max={() => Math.max(minOutputAreaWidth, window.innerWidth - minCodeAreaWidth)}
					onResize={(size) => (outputAreaSize.value = size)}
					onCommit={(size) => savePaneSize("outputAreaSize", size)}
					onReset={() => {
						outputAreaSize.value = defaultOutputAreaWidth;
						savePaneSize("outputAreaSize", null);
					}}
				/>

				<div
					class={styles.outputArea}
					ref={outputArea}
					style={{ '--output-width': `${outputAreaSize.value}px` }}
				>
					<GamePanel
						fill={helpHidden.value || helpAreaSize.value !== null}
						shaking={screenShake.value > 0}
						onRun={onRun}
						onStop={onStop}
					>
						<SandboxedGameFrame
							class={styles.screen}
							title="Game"
							onController={(controller) => {
								gamePlayerRef.value = controller;
							}}
							onError={(error) => {
								console.error(error.raw);
								errorLog.value = appendError(errorLog.value, error);
							}}
						/>
					</GamePanel>
					<div class={styles.helpHandle} hidden={helpHidden.value}>
						<SplitHandle
							orientation="horizontal"
							label="Resize game and help"
							value={measuredHelpSize.value}
							min={minHelpAreaHeight}
							max={() => Math.max(minHelpAreaHeight, (outputArea.current?.clientHeight ?? 0) - minScreenAreaHeight)}
							onResize={(size) => (helpAreaSize.value = size)}
							onCommit={(size) => savePaneSize("helpPaneHeight", size)}
							onReset={() => {
								helpAreaSize.value = null;
								savePaneSize("helpPaneHeight", null);
							}}
						/>
					</div>
					<div
						ref={helpArea}
						class={styles.helpContainer}
						data-hidden={helpHidden.value}
						style={helpAreaSize.value !== null && !helpHidden.value ? { flex: `0 1 ${helpAreaSize.value}px` } : {}}
					>
							{!(
								(persistenceState.value.kind === PersistenceStateKind.SHARED ||
									persistenceState.value.kind ===
										PersistenceStateKind.PERSISTED) &&
								persistenceState.value.tutorial
							) && (
								<Help
									sessionId={sessionId}
									hidden={helpHidden}
									persistenceState={persistenceState}
									initialVisible={!cookies.hideHelp}
								/>
							)}

							{(persistenceState.value.kind === PersistenceStateKind.SHARED ||
								persistenceState.value.kind === PersistenceStateKind.PERSISTED) &&
								persistenceState.value.tutorial && (
									<Help
										sessionId={sessionId}
										hidden={helpHidden}
										tutorialContent={
											persistenceState.value.tutorial
										}
										persistenceState={persistenceState}
										showingTutorialWarning={
											showingTutorialWarning
										}
									/>
								)}
					</div>
				</div>
			</div>

			<EditorStatus />
			<EditorModal />
			{persistenceState.value.kind === PersistenceStateKind.IN_MEMORY &&
				persistenceState.value.showInitialWarning && (
					<DraftWarningModal persistenceState={persistenceState} />
				)}

			{versionState.value != "OK" && (
				<VersionWarningModal versionState={versionState} />
			)}

			{eotMessage.value && eotMessage.value.status != "ALL_GOOD" && (
				<OutOfSpaceModal eotMessage={eotMessage} />
			)}

			{showingTutorialWarning.value && (
				<TutorialWarningModal
					exitTutorial={() => exitTutorial(persistenceState, sessionId)}
					showingTutorialWarning={showingTutorialWarning}
				/>
			)}
			<MigrateToast persistenceState={persistenceState} />
			<SessionConflictWarningModal sessionId={sessionId} gameId={gameId} />
			<ShortcutsDialog />
		</div>
	));
}
