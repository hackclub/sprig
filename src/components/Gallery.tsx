import { useMemo, useState, useEffect } from "preact/hooks";
import type { GameMetadata } from "../lib/game-saving/gallery";
import Button from "./design-system/button";
import Input from "./design-system/input";
import { IoCaretDown, IoSearch } from "react-icons/io5";
import GalleryGame from "./GalleryGame";
import "./gallery.css";

enum SortOrder {
	TUTORIALS_AND_CHRONOLOGICAL,
	CHRONOLOGICAL,
	ASCENDING,
	DESCENDING
}
type GalleryGameMetadata = GameMetadata & { show: boolean };
type Filter = {
	query: string,
	tags: string[],
	sort: SortOrder
}

export default function Gallery({ games, tags }: { games: GameMetadata[], tags: string[] }) {
	const [filter, setFilter] = useState<Filter>({ query: "", sort: SortOrder.TUTORIALS_AND_CHRONOLOGICAL, tags: [] })

	// Pre-sort once without mutating the incoming prop array
	const labeledGames = useMemo(
		() => [...games]
			.sort((a, b) => Date.parse(b.addedOn) - Date.parse(a.addedOn))
			.map((game, i) => (i < 10 ? { ...game, isNew: true } : game)),
		[games]
	);

	const { gamesState, tagCount } = useMemo(() => {
		const lowerCaseQuery = filter.query.trim().toLowerCase();
		const matching = labeledGames
			.filter(game => !lowerCaseQuery
				|| game.lowerCaseTitle.includes(lowerCaseQuery)
				|| game.lowerCaseAuthor.includes(lowerCaseQuery))
			.filter(game => filter.tags.every(tag => tag === "_new" ? game.isNew : game.tags.includes(tag)));

		const counts = Object.create(null) as { [tags: string]: number };
		for (const game of matching) {
			for (const tag of game.tags) counts[tag] = (counts[tag] ?? 0) + 1;
		}
		return {
			gamesState: sortGames([...matching], filter.sort).map(game => ({ ...game, show: true })) as GalleryGameMetadata[],
			tagCount: counts
		};
	}, [labeledGames, filter]);

	useEffect(() => {
		const tagSelect = document.getElementById("tag-select") as HTMLSelectElement | null;
		if (!tagSelect) return;
		tagSelect.selectedIndex = filter.tags.length > 1 ? 2 : filter.tags.length;
	}, [filter.tags.length]);

	function sortGames(games: GameMetadata[], order: SortOrder): GameMetadata[] {

		switch (order) {
			case SortOrder.CHRONOLOGICAL: {
				games.sort((a, b) => Date.parse(b.addedOn) - Date.parse(a.addedOn));
				break;
			}
			case SortOrder.TUTORIALS_AND_CHRONOLOGICAL: {
				games = games.sort((a, b) => 
					isNaN(Date.parse(b.addedOn)) ? -1 : isNaN(Date.parse(a.addedOn)) ? 1 : Date.parse(b.addedOn) - Date.parse(a.addedOn)
				);

				// put tutorials first
				games.sort((a, _) => a.tags.includes("tutorial") ? -1 : 1);
				break;
			}
			case SortOrder.ASCENDING: {
				games.sort((a, b) => a.lowerCaseTitle > b.lowerCaseTitle ? 1 : -1);
				break;
			}
			case SortOrder.DESCENDING: {
				games.sort((a, b) => b.lowerCaseTitle > a.lowerCaseTitle ? 1 : -1);
				break;
			}
		}
		return games;
	}

	const isFiltered = Boolean(filter.query.trim()) || filter.tags.length > 0;
	const clearFilters = () => setFilter(prev => ({ ...prev, query: "", tags: [] }));

	return (
		<div>
			<div class="info-split">
				<div class="search-container">
					<p>
						We currently have {games.length} games made by Hack Clubbers.
						Click on any to play in the browser and hack on the code
						in our editor!
					</p>

					<div class="search-controls">
						<div class="select">
							<select onChange={(event) => {
								const target = (event.target! as HTMLSelectElement).value;

								// do not filter if empty string or duplicate
								if (target != "" && !filter.tags.includes(target)) setFilter(_filter => ({ ..._filter, tags: [...filter.tags, target] }));
							}} id="tag-select">
								<option value="">Filter by tag(s)...</option>
								<option value="" hidden>Filtering by tag {filter.tags[0]}...</option>
								<option value="" hidden>Filtering by tags...</option>
								{
									tags.map((tag) =>
										<option value={tag}>#{tag} ({tagCount[tag] || 0})</option>
									)
								}
								<option value="_new">Recently added</option>
							</select>

							<IoCaretDown aria-hidden="true" />
						</div>

						<div class="select">
							<select
								value={SortOrder[filter.sort]}
								onChange={(event) => {
									const next = (event.target! as HTMLSelectElement).value as keyof typeof SortOrder;
									if (!next || !Object.hasOwn(SortOrder, next)) return;
									setFilter(_filter => ({ ..._filter, sort: SortOrder[next] }));
								}}>
								<option value="">Sort by...</option>
								<option value="CHRONOLOGICAL">Release date</option>
								<option value="TUTORIALS_AND_CHRONOLOGICAL">Default</option>
								<option value="ASCENDING">A-Z</option>
								<option value="DESCENDING">Z-A</option>
							</select>

							<IoCaretDown aria-hidden="true" />
						</div>

						<div class="search">
							<IoSearch aria-hidden="true" />
							<Input
								value={filter.query}
								onInput={event => {
									const query = event.currentTarget.value;
									setFilter(_filter => ({ ..._filter, query }));
								}}
								id="search-input"
								placeholder="Search gallery"
							/>
						</div>
					</div>
				</div>
				<div class="join-container">
					<p>
						Add your game to the gallery and get your very own Sprig
						console.
					</p>
					<a href="/get"><Button accent>Add your game</Button></a>
				</div>
			</div>

			<div class="filter-tags">
				{filter.tags.map(tag =>
					<span
						class="tag-span"
						onClick={() => {
							setFilter(filter => ({
								...filter,
								tags: filter.tags.filter(_tag => _tag != tag)
							}));
						}}
					>#{tag} <span class="tag-close">&#10006;</span></span>
				)}

				{filter.tags.length > 1 && <span class="tag-span tag-clear" onClick={() => {
					setFilter(filter => ({ ...filter, tags: [] }))
				}}>clear tags</span>}
			</div>

			{isFiltered && (
				<p class="results-meta" role="status">
					Showing {gamesState.length} of {games.length} games
				</p>
			)}

			<div id="games">
				{gamesState.length === 0 ? (
					<div class="empty-state">
						<p>No games match your search.</p>
						<Button onClick={clearFilters}>Clear filters</Button>
					</div>
				) : gamesState.map((game) => (
					<GalleryGame 
						key={game.filename}
						show={game.show}
						filename={game.filename}
						title={game.title}
						author={game.author}
						tags={game.tags}
						isNew={game.isNew!}
						setFilter={setFilter} filter={filter} />
				))}
			</div>
		</div>
	)
}
