import {useEffect, useRef} from "preact/hooks";
import {signal, type Signal, useSignal} from "@preact/signals";
import {IoCaretBack, IoCaretForward} from "react-icons/io5";
import {VscChevronDown, VscChevronUp} from "react-icons/vsc";
import styles from "./help.module.css";
import {compiledContent} from "../../../docs/docs.md";
import {codeMirror, isNewSaveStrat, type PersistenceState} from "../../lib/state";
import Button from "../design-system/button";
import {saveGame, startSavingGame} from "../big-interactive-pages/editor";
import ChatComponent from "./chat-component";
import GameConsole from "../game-console";
import { logInfo } from "../../lib/console-log";
import { PersistenceStateKind } from "../../lib/state";
interface HelpProps {
	sessionId: string;
	initialVisible?: boolean;
	tutorialContent?: string[];
	persistenceState: Signal<PersistenceState>;
	hidden: Signal<boolean>;
	showingTutorialWarning?: Signal<boolean>;
}
// Rendering the promise itself shows "[object Promise]"
const helpHtml = signal("");
void compiledContent().then((html) => (helpHtml.value = html));

type Tab = "tutorial" | "toolkit" | "chat" | "log";

export default function Help(props: HelpProps) {
	const tab = useSignal<Tab>(props.tutorialContent !== undefined ? "tutorial" : "toolkit");
	const toolkitScroll = useRef(0);
	const toolkitContentRef = useRef<HTMLDivElement>(null);

	// Hiding an element resets its scroll position
	useEffect(() => {
		if (tab.value === "toolkit" && toolkitContentRef.current)
			toolkitContentRef.current.scrollTop = toolkitScroll.current;
	}, [tab.value, props.hidden.value]);

	const tutorialHtml =
		props.tutorialContent &&
		(props.persistenceState?.value.kind == PersistenceStateKind.PERSISTED ||
			props.persistenceState?.value.kind == PersistenceStateKind.SHARED) &&
		props.tutorialContent[props.persistenceState?.value.tutorialIndex || 0];

	const setTutorialIndex = (tutorialIndex: number) => {
		if (props.persistenceState?.value.kind == PersistenceStateKind.PERSISTED) {
			props.persistenceState.value = {
				...props.persistenceState.value,
				stale: true,
				cloudSaveState: "SAVING",
				tutorialIndex,
			};
			if(isNewSaveStrat.value)
				startSavingGame(props.persistenceState, undefined)
			else
				saveGame(
					props.persistenceState,
					codeMirror.value!.state.doc.toString(),
					props.sessionId
				);
		} else if (props.persistenceState?.value.kind == PersistenceStateKind.SHARED) {
			props.persistenceState.value = {
				...props.persistenceState.value,
				tutorialIndex,
			};
		}
	};

	const nextPage = () => {
		const tutorialIndex =
			((props.persistenceState?.value.kind == PersistenceStateKind.PERSISTED ||
				props.persistenceState?.value.kind == PersistenceStateKind.SHARED) &&
				props.persistenceState.value.tutorialIndex) ||
			0;
		setTutorialIndex(tutorialIndex + 1);
	};

	const previousPage = () => {
		const tutorialIndex =
			((props.persistenceState?.value.kind == PersistenceStateKind.PERSISTED ||
				props.persistenceState?.value.kind == PersistenceStateKind.SHARED) &&
				props.persistenceState.value.tutorialIndex) ||
			0;
		setTutorialIndex(tutorialIndex - 1);
	};

	const loggedIn = !!props.persistenceState?.value.session?.user;
	const tabs: { id: Tab; label: string; title?: string; disabled?: boolean }[] = [
		...(tutorialHtml ? [{ id: "tutorial" as const, label: "Tutorial" }] : []),
		{ id: "toolkit", label: "Toolkit" },
		{
			id: "chat",
			label: "Get AI Help",
			title: loggedIn ? "Ask AI for help with your code" : "You must be logged in to use this feature!",
			disabled: props.persistenceState?.value.session === null,
		},
		{ id: "log", label: logInfo.value.length ? `Log (${logInfo.value.length})` : "Log" },
	];

	return (
		<div class={styles.container}>
			<div class={styles.tabs}>
				<div class={styles.tabList} role="tablist" aria-label="Help and output">
					{tabs.map(({ id, label, title, disabled }) => (
						<button
							key={id}
							type="button"
							role="tab"
							aria-selected={!props.hidden.value && tab.value === id}
							class={`${styles.tab} ${!props.hidden.value && tab.value === id ? styles.selected : ""}`}
							title={title}
							disabled={disabled}
							onClick={() => {
								tab.value = id;
								props.hidden.value = false;
							}}
						>
							{label}
						</button>
					))}
				</div>
				<button
					type="button"
					class={styles.toggle}
					aria-label={props.hidden.value ? "Show panel" : "Hide panel"}
					title={props.hidden.value ? "Show panel" : "Hide panel"}
					aria-expanded={!props.hidden.value}
					onClick={() => (props.hidden.value = !props.hidden.value)}
				>
					{props.hidden.value ? <VscChevronUp /> : <VscChevronDown />}
				</button>
			</div>
			{!props.hidden.value && (<>
			<div
				class={styles.content}
				style={{ display: tutorialHtml && tab.value === "tutorial" ? "block" : "none" }}
			>
				<div dangerouslySetInnerHTML={{__html: tutorialHtml || ""}} />

				{(props.persistenceState?.value.kind == PersistenceStateKind.PERSISTED ||
					props.persistenceState?.value.kind == PersistenceStateKind.SHARED) && (
					<>
						<br/>
						<div class={styles.paginationContainer}>
							<div class={styles.backContainer}>
								{props.persistenceState.value.tutorialIndex !=
									undefined &&
									props.persistenceState.value.tutorialIndex >
										0 && (
										<Button
											onClick={previousPage}
											class={`${styles.paginationButton} ${styles.backButton}`}
										>
											<IoCaretBack /> Back
										</Button>
									)}
							</div>

							<div class={styles.centerContainer}>
								{props.persistenceState.value.tutorial &&
									props.persistenceState.value.tutorial
										.length > 1 && (
										<div class={styles.pageIndicator}>
											Page{" "}
											{(props.persistenceState.value
												.tutorialIndex || 0) + 1}
											/
											{props.persistenceState.value
												.tutorial &&
												props.persistenceState.value
													.tutorial.length}
										</div>
									)}
							</div>
							<div class={styles.forwardContainer}>
								{props.persistenceState.value.tutorialIndex !=
									undefined &&
									props.persistenceState.value.tutorial &&
									props.persistenceState.value.tutorialIndex <
										props.persistenceState.value.tutorial
											.length -
											1 && (
										<Button
											onClick={nextPage}
											class={styles.paginationButton}
											accent
										>
											Next <IoCaretForward />
										</Button>
									)}

								{props.persistenceState.value.tutorialIndex !=
									undefined &&
									props.persistenceState.value.tutorial &&
									props.persistenceState.value
										.tutorialIndex ==
										props.persistenceState.value.tutorial
											.length -
											1 && (
										<Button
											class={styles.paginationButton}
											onClick={() => {
												props.showingTutorialWarning!.value =
													true;
											}}
											accent
										>
											Exit Tutorial
										</Button>
									)}
							</div>
						</div>
					</>
				)}
			</div>
			<div
				class={styles.content}
				style={{ display: tab.value === "toolkit" ? "block" : "none" }}
				ref={toolkitContentRef}
				dangerouslySetInnerHTML={{ __html: helpHtml.value }}
				onScroll={(e) => {
					if (tab.value === "toolkit") toolkitScroll.current = e.currentTarget.scrollTop;
				}}
			/>
			{tab.value === "chat" && (
				<div class={styles.chatContent}>
					<ChatComponent persistenceState={props.persistenceState} />
				</div>
			)}
			{tab.value === "log" && <GameConsole />}
			</>)}
		</div>
	);
}
