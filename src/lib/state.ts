import { type Signal, signal } from '@preact/signals'
import { IoColorPalette, IoImage, IoMap, IoMusicalNotes } from 'react-icons/io5'
import type { CodeEditor, FromTo } from './editor/code-editor'

import BitmapEditor from '../components/subeditors/bitmap-editor'
import ColorPickerEditor from '../components/subeditors/color-picker'
import MapEditor from '../components/subeditors/map-editor'
import SequencerEditor from '../components/subeditors/sequencer'
import type { SandboxedGameControllerHandle } from './engine/sandbox-controller'
import type { Game, SessionInfo, RoomParticipant } from './game-saving/account-types'
export type { RoomParticipant } from './game-saving/account-types'

// Error handling
export interface NormalizedError {
	raw: unknown
	description: string
	line?: number | null
	column?: number | null
}

export interface Problem {
	message: string
	severity: 'error' | 'warning'
	/** Both 1-based */
	line: number
	column: number
}

// Editor types
export interface EditorProps {
	text: Signal<string>
}
export const editors = {
	bitmap: {
		label: 'bitmap',
		icon: IoImage,
		modalContent: BitmapEditor,
		fullsizeModal: true,
		needsBitmaps: false
	},
	sequencer: {
		label: 'tune',
		icon: IoMusicalNotes,
		modalContent: SequencerEditor,
		fullsizeModal: true,
		needsBitmaps: false
	},
	map: {
		label: 'map',
		icon: IoMap,
		modalContent: MapEditor,
		fullsizeModal: true,
		needsBitmaps: true
	},
	palette: {
		label: 'color',
		icon: IoColorPalette,
		modalContent: ColorPickerEditor,
		fullsizeModal: false,
		needsBitmaps: false
	}
}
export type EditorKind = keyof typeof editors
export const editorKinds = Object.keys(editors) as EditorKind[]

export interface OpenEditor {
	kind: EditorKind
	editRange: FromTo
	text: string
	/** Goes up whenever the code changed from outside the open editor */
	revision?: number
}

export enum PersistenceStateKind {
	IN_MEMORY = 'IN_MEMORY',
	PERSISTED = 'PERSISTED',
	SHARED = 'SHARED',
	COLLAB = 'COLLAB'
}

// Persistence
export type PersistenceState = ({
	kind: PersistenceStateKind.IN_MEMORY
	showInitialWarning: boolean
} | {
	kind: PersistenceStateKind.PERSISTED
	cloudSaveState: 'SAVED' | 'SAVING' | 'ERROR'
	game: 'LOADING' | Game,
	tutorial?: string[] | undefined,
	tutorialIndex?: number | undefined
} | {
	kind: PersistenceStateKind.SHARED
	name: string
	authorName: string
	code: string,
	tutorial?: string[] | undefined
	tutorialName?: string | undefined
	tutorialIndex?: number | undefined
} | {
	kind: PersistenceStateKind.COLLAB
	game: string | 'LOADING' | Game // String means the game is restricted and only the roomId needs to be shown to the user
	password: string | undefined
	cloudSaveState: 'SAVED' | 'SAVING' | 'ERROR'
}) & {
	session: SessionInfo | null
	stale: boolean
}

export enum ConnectionStatus {
	CONNECTED,
	CONNECTING,
	DISCONNECTED
}

export type RoomState = {
	connectionStatus: ConnectionStatus
	roomId: string
	participants: RoomParticipant[]
}

export type GithubState = {
	username: string,
	session: string
}

export const codeEditor = signal<CodeEditor | null>(null)
export const muted = signal<boolean>(false)
export const errorLog = signal<NormalizedError[]>([])
export const problems = signal<Problem[]>([])
export const problemsOpen = signal(false)
export const cursorInfo = signal({ line: 1, column: 1, selected: 0, cursors: 1 })
export const narrowPane = signal<'code' | 'game'>('code')
export const openEditor = signal<OpenEditor | null>(null)
export const bitmaps = signal<[string, string][]>([])
export const editSessionLength = signal<Date>(new Date());
export const showSaveConflictModal = signal<boolean>(false);
export const continueSaving = signal<boolean>(true);
export const showShortcuts = signal<boolean>(false);
export const showCommands = signal<boolean>(false);
export const gameRunning = signal<boolean>(false);
export const LAST_SAVED_SESSION_ID = 'lastSavedSessionId';

export type ThemeType = "dark" | "light" | "busker";
export type ThemePreference = ThemeType | "system";
export const themeNames: Record<ThemePreference, string> = {
	system: "System",
	light: "Light",
	dark: "Dark",
	busker: "Busker"
};
/** The theme on screen, which is never "system" */
export const theme = signal<ThemeType>("dark");
/** What was picked in the theme menu */
export const themePreference = signal<ThemePreference>("system");
type Theme = {
	navbarIcon: string,
	accent: string,
	accentDark: string,
	accentLight: string,
	fgMutedOnAccent: string,
	background: string,
	color: string
	copyContainerText: string
};

const baseTheme: Theme = {
	navbarIcon: "/SPRIGDINO.png",
	accent: "#078969",
	accentDark: "#136853",
	accentLight: '#80c3a0',
	fgMutedOnAccent: "#8fcabb",
	background: "#2f2f2f",
	color: "black",
	copyContainerText: "white",
};

export const themes: Partial<Record<ThemeType, Theme>> = {
	"dark": {
		...baseTheme,
		background: "#2f2f2f",
	},
	"light": {
		...baseTheme,
		background: "#fafed7",
		copyContainerText: "black"
	},
	"busker": {
		...baseTheme,
		navbarIcon: "/PENNY_HEAD.png",
		accent: "#FFAE06",
	 	accentDark: "#ff9d00",
		accentLight: "#06b0ffb0",
		fgMutedOnAccent: "#6d83ff",
		background: "#3E29ED",
	}
};

export const resolveTheme = (preference: string, systemIsDark: boolean): ThemeType => {
	if (preference === "system") return systemIsDark ? "dark" : "light";
	return preference in themes ? preference as ThemeType : "light";
};

let systemTheme: MediaQueryList | undefined;

export const switchTheme = (preference: ThemePreference) => {
	if (!systemTheme) {
		systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
		systemTheme.addEventListener("change", () => {
			if (themePreference.value === "system") switchTheme("system");
		});
	}
	const themeType = resolveTheme(preference, systemTheme.matches);
	themePreference.value = preference in themeNames ? preference : themeType;
	theme.value = themeType;
	document.documentElement.dataset.theme = themeType;

	// store the new theme value in local storage
	try { localStorage.setItem("theme", themePreference.value) } catch {}

	const themeValue = themes[themeType];
	// set the document values
	const documentStyle = document.body.style;

	documentStyle.background = themeValue?.background?? '';
	document.documentElement.style.setProperty(`--accent`, themeValue?.accent?? '');
	document.documentElement.style.setProperty(`--accent-dark`, themeValue?.accentDark?? '');
	document.documentElement.style.setProperty(`--accent-light`, themeValue?.accentLight?? '');
	document.documentElement.style.setProperty(`--fg-muted-on-accent`, themeValue?.fgMutedOnAccent?? '');
	documentStyle.color = themeValue?.color ?? '';

	// change the color of the text in elements having .copy-container style
	// These includes pages such as 'Gallery' and 'Your Games'
	const copyContainer = document.querySelector(".copy-container") as HTMLDivElement;
	if (copyContainer) {
		copyContainer.style.color = themeValue?.copyContainerText ?? '';
	}
}

/** Goes back to the theme picked last time, or follows the device if none was. */
export const restoreTheme = () => {
	let stored: string | null = null
	try { stored = localStorage.getItem("theme") } catch {}
	switchTheme((stored ?? "system") as ThemePreference)
}

export const isNewSaveStrat = signal<boolean>(false)
export const screenRef = signal<HTMLCanvasElement | null>(null);
export const gamePlayerRef = signal<SandboxedGameControllerHandle | null>(null);
export const cleanupRef = signal<(() => void) | undefined>(undefined);

export interface ReviewState {
	isReviewMode: boolean;
	reviewCode: string | null;
}

export const reviewState = signal<ReviewState>({
	isReviewMode: false,
	reviewCode: null
});
