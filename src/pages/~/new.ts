import type { APIRoute } from 'astro'
import { getSession, makeGame, getGame } from '../../lib/game-saving/account'
import { defaultExampleCode } from '../../lib/examples'
import { getGalleryGames } from '../../lib/game-saving/gallery'
import { maxSprigSourceBytes } from '../../lib/utils/github-raw'
import { isSameOriginRequest } from '../../lib/game-saving/github-transport'
import fs from 'fs'
import path from 'path'

const SPRIG_BASE_URL = process.env.SPRIG_BASE_URL || 'http://localhost:3000'
const maxNameLength = 200
const reviewWindowMs = 10 * 60 * 1000
const maxReviewUploadsPerWindow = 60
let reviewWindow = { startedAt: 0, count: 0 }

const cleanName = (value: string) => value.replaceAll('*/', '* /').replace(/\s+/g, ' ').trim().slice(0, maxNameLength)
const createDefaultWithTitle = (title: string) => defaultExampleCode.replace('@title: ', `@title: ${cleanName(title)}`)

const allowReviewUpload = (): boolean => {
	const now = Date.now()
	if (now - reviewWindow.startedAt > reviewWindowMs) reviewWindow = { startedAt: now, count: 0 }
	reviewWindow.count++
	return reviewWindow.count <= maxReviewUploadsPerWindow
}

export const GET: APIRoute = async ({ request, cookies, redirect }) => {
	if (!isSameOriginRequest(request)) return new Response('Cross-origin request blocked', { status: 403 })
	const session = await getSession(cookies)
	if (!session) return redirect('/editor', 302)

	let name: string | undefined
	let remixId: string | undefined
	try {
		const urlParams = new URL(request.url).searchParams
		if (urlParams.get('name')) name = urlParams.get('name') || undefined
		if (urlParams.get('remix')) remixId = urlParams.get('remix') || undefined
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}
	name = name ? cleanName(name) : undefined

	let code: string
	if (remixId) {
		const foundGame = getGalleryGames().find((game) => game.filename === remixId)
		if (foundGame) {
			const gameContentPath = path.resolve(`./games/${remixId}.js`)
			try {
				code = fs.readFileSync(gameContentPath).toString()
			} catch {
				return new Response('Failed to load game code', { status: 500 })
			}
		} else {
			const originalGame = await getGame(remixId)
			if (!originalGame) return new Response('Game not found', { status: 404 })
			// A remix is a new copy, not a capability to read somebody else's protected source.
			if (!originalGame.unprotected && (!session.session.full || session.user.id !== originalGame.ownerId))
				return new Response('Game not found', { status: 404 })
			code = originalGame.code
		}
	} else {
		code = createDefaultWithTitle(name || '')
	}
	if (new TextEncoder().encode(code).byteLength > maxSprigSourceBytes) return new Response('Game is too large', { status: 413 })

	const game = await makeGame(session.user.id, !session.session.full, name, code)
	return redirect(`/~/${game.id}`, 302)
}

export const POST: APIRoute = async ({ request, redirect }) => {
	const expectedToken = process.env.REVIEW_UPLOAD_TOKEN
	if (!expectedToken) return new Response('Review upload is not configured', { status: 503 })
	if (request.headers.get('authorization') !== `Bearer ${expectedToken}`) return new Response('Unauthorized', { status: 401 })
	if (!allowReviewUpload()) return new Response('Too many review uploads. Try again later.', { status: 429 })

	let name: string | undefined
	let code: string | undefined
	try {
		if (request.headers.get('content-type')?.includes('application/json')) {
			const body = await request.json()
			name = body.name || undefined
			code = body.code || undefined
		} else {
			const formData = await request.formData()
			name = formData.get('name') as string | undefined
			code = formData.get('code') as string | undefined
		}
		if (name !== undefined && typeof name !== 'string') throw 'Invalid game name'
		if (typeof code !== 'string' || !code) throw 'No code provided'
		name = name ? cleanName(name) : undefined
		if (new TextEncoder().encode(code).byteLength > maxSprigSourceBytes) return new Response('Game is too large', { status: 413 })
	} catch (error) {
		return new Response(typeof error === 'string' ? error : 'Bad request body', { status: 400 })
	}

	const game = await makeGame('review-user', true, name, code)
	const createdGame = await getGame(game.id)
	if (!createdGame) return new Response(JSON.stringify({ error: 'Game creation failed' }), { status: 500 })
	const redirectUrl = new URL(`/gallery/play/${game.id}?type=document`, SPRIG_BASE_URL).toString()
	return redirect(redirectUrl, 302)
}
