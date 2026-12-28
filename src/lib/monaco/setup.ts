// Every editor feature, but not the 80 languages that "monaco-editor" itself brings in. The
// JavaScript support loads this file later on anyway. By then it's too late: features that
// arrive after the first editor was created make the second one fail.
import 'monaco-editor/internal/common/workers'
import * as monaco from 'monaco-editor/editor'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import { conf } from 'monaco-editor/languages/definitions/javascript/javascript'
import { javascriptDefaults, ScriptTarget } from 'monaco-editor/languages/features/typescript/register'
import TypeScriptWorker from 'monaco-editor/languages/features/typescript/ts.worker?worker'
import { registerCompletions } from './completions'
import { registerFolding } from './folding'
import { registerFormatting } from './formatting'
import { gameLanguage } from './language'
import { registerQuickFixes } from './quick-fixes'
import { sprigTypes } from './sprig-types'
import { registerTemplateHover } from './templates'

window.MonacoEnvironment = {
	getWorker: (_, label) => label === 'javascript' ? new TypeScriptWorker() : new EditorWorker()
}

monaco.languages.register({ id: 'javascript' })
monaco.languages.setLanguageConfiguration('javascript', conf)
monaco.languages.setMonarchTokensProvider('javascript', gameLanguage)

javascriptDefaults.setCompilerOptions({
	target: ScriptTarget.ESNext,
	allowNonTsExtensions: true,
	allowJs: true,
	checkJs: true,
	strict: false,
	// Games have no page to work with, so leaving out the DOM keeps hundreds of
	// functions that do nothing here out of the suggestions
	lib: ['es2022']
})
// ./problems.ts picks out the problems worth showing
javascriptDefaults.setDiagnosticsOptions({ noSyntaxValidation: true, noSemanticValidation: true, noSuggestionDiagnostics: true })
javascriptDefaults.setModeConfiguration({
	...javascriptDefaults.modeConfiguration,
	completionItems: false,
	diagnostics: false,
	documentRangeFormattingEdits: false,
	onTypeFormattingEdits: false,
	codeActions: false,
	inlayHints: false
})
javascriptDefaults.setExtraLibs([{ content: sprigTypes, filePath: 'ts:sprig.d.ts' }])
javascriptDefaults.setEagerModelSync(true)

registerCompletions()
registerFolding()
registerFormatting()
registerQuickFixes()
registerTemplateHover()

export { monaco }
