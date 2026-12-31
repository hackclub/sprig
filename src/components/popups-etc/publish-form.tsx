import type { Signal } from '@preact/signals'
import type { ComponentChildren } from 'preact'
import { useId, useRef, useState } from 'preact/hooks'
import { IoAdd, IoCheckmark, IoImageOutline } from 'react-icons/io5'
import { VscLoading } from 'react-icons/vsc'
import { allowedImageTypes, checkForm, checkGameCodeForPublish, cleanTag, type FormProblems, formatDetails, hasSafeImageDimensions, isSafeThumbnailDataUrl, maxThumbnailBytes, popularTags, type PublishForm, suggestTags, usedKeys } from '../../lib/game-saving/game-details'
import Button from '../design-system/button'
import styles from './publish-form.module.css'

interface PublishFormProps {
	form: Signal<PublishForm>
	/** Problems only the server knows about, like a name that's taken */
	problems: Signal<FormProblems>
	code: string
	username: string
	busy: boolean
	onPublish: () => void
}

interface FieldProps {
	label: string
	hint?: string
	problem: string | undefined
	children: (attributes: { id: string, 'aria-invalid': boolean, 'aria-describedby': string }) => ComponentChildren
}

function Field({ label, hint, problem, children }: FieldProps) {
	const id = useId()
	return (
		<div class={styles.field}>
			<label for={id}>{label}</label>
			{children({ id, 'aria-invalid': !!problem, 'aria-describedby': `${id}-note` })}
			<p id={`${id}-note`} class={problem ? styles.problem : styles.hint}>{problem ?? hint}</p>
		</div>
	)
}

export default function PublishFormPanel({ form, problems, code, username, busy, onPublish }: PublishFormProps) {
	const [showProblems, setShowProblems] = useState(false)
	const [newTag, setNewTag] = useState('')
	const imageRequest = useRef(0)
	const imagePending = useRef(false)
	const [imageBusy, setImageBusy] = useState(false)
	const setPendingImage = (pending: boolean) => {
		imagePending.current = pending
		setImageBusy(pending)
	}
	const values = form.value
	const missing = checkForm(values)
	const shown = { ...showProblems ? missing : {}, ...problems.value }
	const left = Object.keys(missing).length

	const update = (changes: Partial<PublishForm>) => {
		const next = { ...form.value, ...changes }
		if (!next.tagsPicked) next.tags = suggestTags(`${next.title} ${next.description}`)
		form.value = next
		problems.value = Object.fromEntries(Object.entries(problems.value).filter(([field]) => !(field in changes)))
	}
	const toggleTag = (tag: string) => update({
		tagsPicked: true,
		tags: values.tags.includes(tag) ? values.tags.filter(other => other !== tag) : [...values.tags, tag]
	})
	const addTag = () => {
		const tag = cleanTag(newTag)
		setNewTag('')
		if (tag && !values.tags.includes(tag)) toggleTag(tag)
	}
	const convertToPng = (dataUrl: string): Promise<string> => new Promise((resolve, reject) => {
		const img = new Image()
		img.onload = () => {
			if (!hasSafeImageDimensions(img.naturalWidth, img.naturalHeight)) {
				reject(new Error('Image dimensions are too large'))
				return
			}
			const canvas = document.createElement('canvas')
			canvas.width = img.naturalWidth
			canvas.height = img.naturalHeight
			const ctx = canvas.getContext('2d')
			if (!ctx) return reject(new Error('Could not create canvas context'))
			ctx.drawImage(img, 0, 0)
			resolve(canvas.toDataURL('image/png'))
		}
		img.onerror = () => reject(new Error('Could not decode image'))
		img.src = dataUrl
	})

	const useImage = (file: File | undefined) => {
		if (!file) return
		const request = ++imageRequest.current
		const current = () => request === imageRequest.current
		if (!allowedImageTypes.has(file.type)) {
			setPendingImage(false)
			problems.value = { ...problems.value, thumbnail: 'Choose a PNG, JPEG, WebP or GIF picture.' }
			return
		}
		if (file.size > maxThumbnailBytes) {
			setPendingImage(false)
			problems.value = { ...problems.value, thumbnail: 'That picture is too big. Keep it under 5 MB.' }
			return
		}
		setPendingImage(true)
		const reader = new FileReader()
		reader.onerror = () => {
			if (!current()) return
			setPendingImage(false)
			problems.value = { ...problems.value, thumbnail: 'Couldn\'t read that picture.' }
		}
		reader.onload = async () => {
			if (!current()) return
			const result = reader.result
			if (typeof result !== 'string' || !isSafeThumbnailDataUrl(result)) {
				setPendingImage(false)
				problems.value = { ...problems.value, thumbnail: 'Choose a PNG, JPEG, WebP or GIF picture.' }
				return
			}
			// Auto-triage expects games/img/<name>.png to be a real PNG
			if (file.type === 'image/png') {
				setPendingImage(false)
				update({ thumbnail: result })
				return
			}
			try {
				const png = await convertToPng(result)
				if (!current()) return
				if (!isSafeThumbnailDataUrl(png)) throw new Error('Invalid PNG output')
				if (new TextEncoder().encode(png).byteLength > maxThumbnailBytes * 1.4) {
					setPendingImage(false)
					problems.value = { ...problems.value, thumbnail: 'Converted PNG is too big. Keep it under 5 MB.' }
					return
				}
				setPendingImage(false)
				update({ thumbnail: png })
			} catch {
				if (!current()) return
				setPendingImage(false)
				problems.value = { ...problems.value, thumbnail: 'Couldn\'t convert that picture to PNG. Try uploading a PNG.' }
			}
		}
		reader.readAsDataURL(file)
	}

	const keys = usedKeys(code)
	const codeIssues = checkGameCodeForPublish(code)

	return (
		<form
			class={styles.form}
			noValidate
			onSubmit={event => {
				event.preventDefault()
				if (busy || imagePending.current) return
				if (codeIssues.length > 0) return
				if (!left) return onPublish()
				setShowProblems(true)
				// Once the messages are there
				const target = event.currentTarget
				setTimeout(() => target.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
			}}
		>
			<header>
				<h2>Publish your game</h2>
				<p>We filled in what we could. Check it, add the rest and you're done.</p>
			</header>

			<div class={styles.pair}>
				<Field label='Name' problem={shown.title}>
					{attributes => <input {...attributes} type='text' value={values.title} placeholder='Box Town' onInput={event => update({ title: event.currentTarget.value })} />}
				</Field>
				<Field label='Made by' problem={shown.author}>
					{attributes => <input {...attributes} type='text' value={values.author} placeholder={username} onInput={event => update({ author: event.currentTarget.value })} />}
				</Field>
			</div>

			<Field label='What is it about?' problem={shown.description}>
				{attributes => <textarea {...attributes} rows={2} value={values.description} placeholder='Push boxes to the goal without getting stuck.' onInput={event => update({ description: event.currentTarget.value })} />}
			</Field>

			<Field label='How do you play?' hint={keys.length ? `Your game uses ${keys.join(', ')}.` : undefined} problem={shown.howToPlay}>
				{attributes => <textarea {...attributes} rows={2} value={values.howToPlay} placeholder='WASD to move, J to start over.' onInput={event => update({ howToPlay: event.currentTarget.value })} />}
			</Field>

			<Field label='Tags' hint={!values.tagsPicked && values.tags.length ? 'Picked for you. Change them if they\'re off.' : undefined} problem={shown.tags}>
				{attributes => (
					<div class={styles.tags}>
						{[...new Set([...popularTags, ...values.tags])].map(tag => (
							<button key={tag} type='button' class={styles.tag} aria-pressed={values.tags.includes(tag)} onClick={() => toggleTag(tag)}>
								{values.tags.includes(tag) && <IoCheckmark aria-hidden />}{tag}
							</button>
						))}
						<span class={styles.newTag}>
							<input
								{...attributes}
								type='text'
								aria-label='Add your own tag'
								placeholder='Your own'
								value={newTag}
								onInput={event => setNewTag(event.currentTarget.value)}
								onKeyDown={event => {
									if (event.key !== 'Enter') return
									event.preventDefault()
									addTag()
								}}
								onBlur={addTag}
							/>
							<button type='button' aria-label='Add tag' onClick={addTag}><IoAdd /></button>
						</span>
					</div>
				)}
			</Field>

			<Field label='Picture (optional)' problem={shown.thumbnail}>
				{attributes => (
					<label
						class={styles.picture}
						onDragOver={event => event.preventDefault()}
						onDrop={event => {
							event.preventDefault()
							useImage(event.dataTransfer?.files[0])
						}}
					>
						{values.thumbnail && isSafeThumbnailDataUrl(values.thumbnail) ? <img src={values.thumbnail} alt='Your picture' /> : <IoImageOutline aria-hidden />}
						<span>{values.thumbnail ? 'Choose another picture' : 'Drop a picture here or click to choose one'}</span>
						<input {...attributes} type='file' accept='image/png,image/jpeg,image/webp,image/gif' onChange={event => useImage(event.currentTarget.files?.[0])} />
					</label>
				)}
			</Field>

			<details class={styles.preview}>
				<summary>We'll put this at the top of your code</summary>
				<pre>{formatDetails(values)}</pre>
			</details>

			{codeIssues.length > 0 && (
				<div class={styles.problem} role='alert'>
					{codeIssues.map(issue => <p key={issue}>{issue}</p>)}
				</div>
			)}

			<footer>
				<span class={styles.hint} role='status'>{codeIssues.length ? 'Fix the code issue above before publishing' : imageBusy ? 'Adding your picture...' : left ? `${left} thing${left === 1 ? '' : 's'} left to fill in` : `Ready to publish as ${username}`}</span>
				<Button type='submit' accent disabled={codeIssues.length > 0 || imageBusy} loading={busy} spinnyIcon={busy} {...busy ? { icon: VscLoading } : {}}>Publish</Button>
			</footer>
		</form>
	)
}
