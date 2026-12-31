import type { Uri } from 'monaco-editor/editor'
import { getJavaScriptWorker } from 'monaco-editor/languages/features/typescript/register'

/** The TypeScript language service, which runs in its own thread */
export const languageService = async (uri: Uri) => (await getJavaScriptWorker())(uri)
