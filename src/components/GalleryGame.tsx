import { useEffect, useState, useRef } from "preact/hooks";
import { loadThumbnailUrl } from "../lib/thumbnail";

type GalleryGameProps = {
	filename: string
	title: string
	author: string
	tags: string[]
	isNew: boolean
	show: boolean
	filter: any,
	setFilter: Function
}

export default function GalleryGame({ setFilter, filter, show, filename, title, author, tags, isNew }: GalleryGameProps) {
	const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
	const gameRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const node = gameRef.current;
		if (!node || thumbnailUrl) return undefined;
		let cancelled = false;
		const observer = new IntersectionObserver(entries => {
			if (!entries.some(entry => entry.isIntersecting)) return;
			observer.disconnect();
			loadThumbnailUrl(filename).then(thumbnail => {
				if (!cancelled) setThumbnailUrl(thumbnail);
			});
		}, { threshold: 0.1 });

		observer.observe(node);
		return () => {
			cancelled = true;
			observer.disconnect();
		};
	}, [filename, thumbnailUrl, show]);

	if (!show) return null;

	const gameUrl = `/gallery/play/${filename}`;

	const openGame = () => window.open(gameUrl, '_blank', 'noopener,noreferrer');

	return (
		<div
			ref={gameRef}
			className="game"
			role="link"
			tabIndex={0}
			onClick={openGame}
			onKeyDown={event => {
				if (event.key !== 'Enter' && event.key !== ' ') return;
				event.preventDefault();
				openGame();
			}}
		>
			{tags.includes("tutorial") ? (
				<span class="badge tutorial">Tutorial</span>
			) : isNew ? (
				<span class="badge new">New</span>
			) : null}

			<div class="thumbnail-slot">
				{thumbnailUrl
					? <img src={thumbnailUrl} alt={`${title} thumbnail`} data-loaded='true' />
					: <div class="thumbnail-skeleton" aria-hidden="true" />}
			</div>

			<h3>{title}</h3>
			<p class="author">by @{author}</p>
			<p class="tags" onClick={(e) => e.stopPropagation()}>

				{tags.map((tag) =>
					<span class="game-tag" onClick={() => setFilter((_filter: any) => ({ ..._filter, tags: [...filter.tags, tag] }))}>#{tag} </span>
				)}
			</p>
		</div>
	)
}