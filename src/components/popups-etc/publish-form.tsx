import type { Signal } from '@preact/signals'
import type { ComponentChildren } from 'preact'
import { useId, useState } from 'preact/hooks'
import { IoAdd, IoCheckmark, IoImageOutline } from 'react-icons/io5'
import { VscLoading } from 'react-icons/vsc'
import { allowedImageTypes, checkForm, cleanTag, type FormProblems, formatDetails, isSafeThumbnailDataUrl, maxThumbnailBytes, popularTags, type PublishForm, suggestTags, usedKeys } from '../../lib/game-saving/game-details'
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
	const useImage = (file: File | undefined) => {
		if (!file) return
		if (!allowedImageTypes.has(file.type)) {
			problems.value = { ...problems.value, thumbnail: 'Choose a PNG, JPEG, WebP or GIF picture.' }
			return
		}
		if (file.size > maxThumbnailBytes) {
			problems.value = { ...problems.value, thumbnail: 'That picture is too big. Keep it under 5 MB.' }
			return
		}
		const reader = new FileReader()
		reader.onerror = () => {
			problems.value = { ...problems.value, thumbnail: 'Couldn\'t read that picture.' }
		}
		reader.onload = () => {
			const result = reader.result
			if (typeof result !== 'string' || !isSafeThumbnailDataUrl(result)) {
				problems.value = { ...problems.value, thumbnail: 'Choose a PNG, JPEG, WebP or GIF picture.' }
				return
			}
			update({ thumbnail: result })
		}
		reader.readAsDataURL(file)
	}

	const keys = usedKeys(code)

	return (
		<form
			class={styles.form}
			noValidate
			onSubmit={event => {
				event.preventDefault()
				if (busy) return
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

			<footer>
				<span class={styles.hint} role='status'>{left ? `${left} thing${left === 1 ? '' : 's'} left to fill in` : `Ready to publish as ${username}`}</span>
				<Button type='submit' accent loading={busy} spinnyIcon={busy} {...busy ? { icon: VscLoading } : {}}>Publish</Button>
			</footer>
		</form>
	)
}
