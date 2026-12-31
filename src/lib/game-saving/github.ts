import { githubOperationRequest, type GithubOperation } from './github-transport'

export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class GitHubApiError extends Error {
	status: number;
	data: any;
	constructor(status: number, statusText: string, data: any) {
		const rawDetail = data?.message || (typeof data === "string" ? data : (data && Object.keys(data).length > 0 ? JSON.stringify(data) : ""));
		const info = [statusText, rawDetail && rawDetail !== statusText ? rawDetail : ""].filter(Boolean).join(" - ");
		super(`GitHub API Error (${status})${info ? `: ${info}` : ""}`);
		this.name = "GitHubApiError";
		this.status = status;
		this.data = data;
	}
}

async function handleResponse(response: Response): Promise<any> {
	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		const error = new GitHubApiError(response.status, response.statusText, errorData);
		console.error(error.message);
		throw error;
	}
	return response.json().catch(() => ({}));
}

async function fetchWithRetry(
	url: string,
	options: RequestInit,
	operation?: GithubOperation,
	params: Record<string, unknown> = {},
	retries: number = 3,
	delayMs: number = 1000
): Promise<Response> {
	let lastResponse: Response | undefined;
	let lastError: unknown;

	for (let attempt = 0; attempt < retries; attempt++) {
		try {
			const browser = typeof window !== 'undefined'
			if (browser && !operation) throw new Error('A named GitHub operation is required in the browser')
			const response = await fetch(
				browser ? '/api/github' : url,
				browser ? githubOperationRequest(operation!, params) : options
			);
			if (response.ok) return response;

			lastResponse = response;

			const isRetryable = response.status === 429 || response.status >= 500;
			if (!isRetryable) {
				return response;
			}

			if (attempt < retries - 1) {
				console.warn(
					`Retrying GitHub API request (${attempt + 1}/${retries}) for status ${response.status}`
				);
				await delay(delayMs * (attempt + 1));
			}
		} catch (error) {
			lastError = error;
			lastResponse = undefined;
			if (attempt < retries - 1) {
				console.warn(
					`Retrying GitHub API request (${attempt + 1}/${retries}) after network error:`,
					error
				);
				await delay(delayMs * (attempt + 1));
			}
		}
	}

	if (lastResponse) {
		return lastResponse;
	}

	throw lastError instanceof Error
		? lastError
		: new Error("Max retries reached, request failed.");
}

// Generates authorization headers for GitHub API requests using the provided access token.
function getAuthHeaders(accessToken: string): HeadersInit {
	return {
		Authorization: `Bearer ${accessToken}`,
		Accept: "application/json",
	};
}

// Generates headers for JSON-based API requests, including authorization if an access token is provided.
function getJsonHeaders(accessToken?: string): HeadersInit {
	const headers: HeadersInit = {
		"Content-Type": "application/json",
		Accept: "application/json",
	};
	if (accessToken) {
		headers.Authorization = `Bearer ${accessToken}`; // Add authorization header if access token is provided
	}
	return headers;
}

// Fetches the authenticated GitHub user's details using the provided access token.
export async function fetchGitHubUser(accessToken: string): Promise<any> {
	const response = await fetchWithRetry("https://api.github.com/user", {
		headers: getAuthHeaders(accessToken),
	}, 'getUser');

	return handleResponse(response);
}

// Validates if the provided GitHub access token is valid by making a test request to GitHub API.
export async function validateGitHubToken(
	accessToken: string
): Promise<boolean> {
	const response = await fetchWithRetry("https://api.github.com/user", {
		headers: getAuthHeaders(accessToken),
	}, 'getUser');

	return response.ok; // Return true if the token is valid, otherwise false
}

// Forks a specified repository on GitHub using the provided access token.
export async function forkRepository(
	accessToken: string,
	owner: string,
	repo: string
): Promise<any> {
	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/forks`, // GitHub API endpoint to fork a repository
		{
			method: "POST",
			headers: getAuthHeaders(accessToken),
		},
		'forkRepository',
		{ owner, repo }
	);

	return handleResponse(response);
}

// Creates a new branch in the specified GitHub repository based on a commit SHA.
export async function createBranch(
	accessToken: string,
	owner: string,
	repo: string,
	branchName: string,
	sha: string
): Promise<any> {
	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/git/refs`, // GitHub API endpoint to create a branch
		{
			method: "POST",
			headers: getJsonHeaders(accessToken),
			body: JSON.stringify({
				ref: `refs/heads/${branchName}`,
				sha: sha,
			}),
		},
		'createRef',
		{ owner, repo, branchName, sha }
	);

	return handleResponse(response);
}

// Creates a new commit in the GitHub repository.
export async function createCommit(
	accessToken: string,
	owner: string,
	repo: string,
	message: string,
	treeSha: string,
	parentSha: string,
	branchName: string
): Promise<any> {
	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/git/commits`, // GitHub API endpoint to create a commit
		{
			method: "POST",
			headers: getJsonHeaders(accessToken),
			body: JSON.stringify({
				message: message,
				tree: treeSha,
				parents: [parentSha],
			}),
		},
		'createCommit',
		{ owner, repo, message, treeSha, parentSha, branchName }
	);

	return handleResponse(response); // Return the created commit
}

// Creates a pull request on a GitHub repository.
export async function createPullRequest(
	accessToken: string,
	owner: string,
	repo: string,
	title: string,
	head: string,
	base: string,
	body: string,
	forkOwner: string,
	gameId: string,
	onRecordError?: (error: unknown) => void
): Promise<any> {
	await delay(5000); // Delay to ensure the forked repository is ready
	const fullHead = `${forkOwner}:${head}`;

	try {
		// Create the pull request
		const response = await fetchWithRetry(
			`https://api.github.com/repos/${owner}/${repo}/pulls`, // GitHub API endpoint for creating pull requests
			{
				method: "POST",
				headers: getJsonHeaders(accessToken),
				body: JSON.stringify({
					title: title,
					head: fullHead,
					base: base,
					body: body,
				}),
			},
			'createPullRequest',
			{ owner, repo, title, head, base, body, forkOwner }
		);

		const pullRequest = await handleResponse(response);
		const prUrl = pullRequest.html_url; // URL of the created pull request

		try {
			await recordGamePullRequest(gameId, prUrl);
		} catch (error) {
			if (onRecordError) {
				onRecordError(error);
			} else {
				console.warn("The pull request was created, but saving it on the game failed:", error);
			}
		}

		return pullRequest;
	} catch (error: any) {
		console.error("Error creating pull request:", error);

		if (error.message?.includes("422")) {
			console.error(
				"422 Unprocessable Content: This usually indicates an issue with the 'head' branch. Ensure the branch exists in the fork."
			);
		}
		throw error;
	}
}

export async function recordGamePullRequest(
	gameId: string,
	prUrl: string
): Promise<void> {
	if (!gameId) {
		return;
	}

	const updateGamePRResponse = await fetch(
		`/api/games/github-update-game`, // Endpoint to update game metadata with the pull request
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				gameId,
				githubPR: prUrl,
				isPublished: true,
			}),
		}
	);

	if (!updateGamePRResponse.ok) {
		const rawText = await updateGamePRResponse.text().catch(() => "");
		let parsed: any;
		try {
			parsed = JSON.parse(rawText);
		} catch {
			parsed = null;
		}
		const message = parsed?.error || parsed?.message || rawText || "Failed to update GitHub PR URL in game";
		throw new Error(message);
	}
}

export const EDITOR_BRANCH_PREFIX = "Automated-PR-";
export const EDITOR_BRANCH_REGEX = /^Automated-PR-\d+$/;

export function isEditorPullRequest(pullRequest: any, author: string, allowClosed = false): boolean {
	const validState = pullRequest?.state === "open" || (allowClosed && pullRequest?.state === "closed" && !pullRequest?.merged_at);
	return (
		Boolean(validState) &&
		pullRequest?.head?.repo?.owner?.login?.toLowerCase() === author.toLowerCase() &&
		EDITOR_BRANCH_REGEX.test(pullRequest?.head?.ref ?? "")
	);
}

async function fetchPullRequestWithFiles(
	accessToken: string,
	owner: string,
	repo: string,
	pullNumber: number
): Promise<{ pullRequest: any; files: any[] }> {
	const pullResponse = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`,
		{
			headers: getAuthHeaders(accessToken),
		},
		'getPullRequest',
		{ owner, repo, pullNumber }
	);
	const pullRequest = await handleResponse(pullResponse);
	const filesResponse = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/files?per_page=100`,
		{
			headers: getAuthHeaders(accessToken),
		},
		'getPullRequestFiles',
		{ owner, repo, pullNumber }
	);
	const files = await handleResponse(filesResponse);
	return { pullRequest, files };
}

export async function findGamePullRequest(
	accessToken: string,
	owner: string,
	repo: string,
	author: string,
	gamePath: string,
	savedPullRequestUrl?: string | null
): Promise<{ pullRequest: any; files: any[] } | null> {
	if (!author) {
		throw new Error("GitHub username is required to check for existing pull requests.");
	}

	const saved = savedPullRequestUrl?.match(new RegExp(`^https://github\\.com/${owner}/${repo}/pull/(\\d+)`));
	let closedSavedPR: { pullRequest: any; files: any[] } | null = null;
	if (saved) {
		try {
			const found = await fetchPullRequestWithFiles(accessToken, owner, repo, Number(saved[1]));
			if (isEditorPullRequest(found.pullRequest, author, false)) return found;
			if (isEditorPullRequest(found.pullRequest, author, true)) {
				closedSavedPR = found;
			}
		} catch (error: any) {
			if (error?.status === 404 || error?.message?.includes("404")) {
				console.warn(`Saved pull request #${saved[1]} not found (404). Falling through to search.`);
			} else {
				throw error;
			}
		}
	}

	const query = encodeURIComponent(`repo:${owner}/${repo} is:pr is:open author:${author}`);
	const searchResponse = await fetchWithRetry(
		`https://api.github.com/search/issues?q=${query}&sort=created&order=asc&per_page=100`,
		{
			headers: getAuthHeaders(accessToken),
		},
		'searchPullRequests',
		{ owner, repo, state: 'open' }
	);
	const results = await handleResponse(searchResponse);

	if (results.incomplete_results) {
		throw new Error("GitHub PR search timed out or returned incomplete results. Please try again.");
	}

	let skippedCount = 0;
	for (const item of results.items ?? []) {
		let pullRequest;
		try {
			const pullResponse = await fetchWithRetry(
				`https://api.github.com/repos/${owner}/${repo}/pulls/${item.number}`,
				{
					headers: getAuthHeaders(accessToken),
				},
				'getPullRequest',
				{ owner, repo, pullNumber: item.number }
			);
			pullRequest = await handleResponse(pullResponse);
		} catch (error: any) {
			if (error?.status !== 404 && !error?.message?.includes("404")) {
				skippedCount++;
			}
			console.warn(`Skipping pull request #${item.number} while looking for this game's pull request:`, error);
			continue;
		}

		if (!isEditorPullRequest(pullRequest, author)) continue;

		try {
			const filesResponse = await fetchWithRetry(
				`https://api.github.com/repos/${owner}/${repo}/pulls/${item.number}/files?per_page=100`,
				{
					headers: getAuthHeaders(accessToken),
				},
				'getPullRequestFiles',
				{ owner, repo, pullNumber: item.number }
			);
			const files = await handleResponse(filesResponse);
			if (files.some((file: any) => file.filename === gamePath && file.status !== "removed")) {
				return { pullRequest, files };
			}
		} catch (error: any) {
			if (error?.status !== 404 && !error?.message?.includes("404")) {
				skippedCount++;
			}
			console.warn(`Skipping files for pull request #${item.number}:`, error);
		}
	}

	if (skippedCount > 0) {
		throw new Error(`Failed to check all open pull requests (${skippedCount} failed to load). Please try again.`);
	}

	if (closedSavedPR && closedSavedPR.files.some((file: any) => file.filename === gamePath && file.status !== "removed")) {
		return closedSavedPR;
	}

	const closedQuery = encodeURIComponent(`repo:${owner}/${repo} is:pr is:closed is:unmerged author:${author}`);
	const closedSearchResponse = await fetchWithRetry(
		`https://api.github.com/search/issues?q=${closedQuery}&sort=updated&order=desc&per_page=100`,
		{
			headers: getAuthHeaders(accessToken),
		},
		'searchPullRequests',
		{ owner, repo, state: 'closed' }
	);
	const closedResults = await handleResponse(closedSearchResponse);

	if (closedResults.incomplete_results) {
		throw new Error("GitHub PR search timed out or returned incomplete results. Please try again.");
	}

	let closedSkippedCount = 0;
	for (const item of closedResults.items ?? []) {
		let pullRequest;
		try {
			const pullResponse = await fetchWithRetry(
				`https://api.github.com/repos/${owner}/${repo}/pulls/${item.number}`,
				{
					headers: getAuthHeaders(accessToken),
				},
				'getPullRequest',
				{ owner, repo, pullNumber: item.number }
			);
			pullRequest = await handleResponse(pullResponse);
		} catch (error: any) {
			if (error?.status !== 404 && !error?.message?.includes("404")) {
				closedSkippedCount++;
			}
			console.warn(`Skipping closed pull request #${item.number} while looking for this game's pull request:`, error);
			continue;
		}

		if (!isEditorPullRequest(pullRequest, author, true)) continue;

		try {
			const filesResponse = await fetchWithRetry(
				`https://api.github.com/repos/${owner}/${repo}/pulls/${item.number}/files?per_page=100`,
				{
					headers: getAuthHeaders(accessToken),
				},
				'getPullRequestFiles',
				{ owner, repo, pullNumber: item.number }
			);
			const files = await handleResponse(filesResponse);
			if (files.some((file: any) => file.filename === gamePath && file.status !== "removed")) {
				return { pullRequest, files };
			}
		} catch (error: any) {
			if (error?.status !== 404 && !error?.message?.includes("404")) {
				closedSkippedCount++;
			}
			console.warn(`Skipping files for closed pull request #${item.number}:`, error);
		}
	}

	if (closedSkippedCount > 0) {
		throw new Error(`Failed to check all closed pull requests (${closedSkippedCount} failed to load). Please try again.`);
	}

	return closedSavedPR ?? null;
}

export async function fetchCommitTreeSha(
	accessToken: string,
	owner: string,
	repo: string,
	commitSha: string,
	branchName: string
): Promise<string> {
	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/git/commits/${commitSha}`,
		{
			headers: getAuthHeaders(accessToken),
		},
		'getCommit',
		{ owner, repo, commitSha, branchName }
	);
	const data = await handleResponse(response);
	if (!data?.tree?.sha) {
		throw new Error("Invalid commit data received from GitHub: missing tree SHA.");
	}
	return data.tree.sha;
}

export async function updatePullRequest(
	accessToken: string,
	owner: string,
	repo: string,
	pullNumber: number,
	updates: { title?: string; body?: string; state?: "open" | "closed" }
): Promise<any> {
	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`,
		{
			method: "PATCH",
			headers: getJsonHeaders(accessToken),
			body: JSON.stringify(updates),
		},
		'updatePullRequest',
		{ owner, repo, pullNumber, updates }
	);

	return handleResponse(response);
}

export const updatePullRequestTitle = (
	accessToken: string,
	owner: string,
	repo: string,
	pullNumber: number,
	title: string
) => updatePullRequest(accessToken, owner, repo, pullNumber, { title });

// Fetches the latest commit SHA for the specified branch in a GitHub repository.
export async function fetchLatestCommitSha(
	accessToken: string,
	owner: string,
	repo: string,
	branch: string
): Promise<string> {
	const url = `https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${branch}`;
	const response = await fetchWithRetry(url, {
		headers: getAuthHeaders(accessToken),
	}, 'getRef', { owner, repo, branch });
	const data = await handleResponse(response); // Return the commit SHA
	return data.object.sha;
}

// Creates a blob (file) in a GitHub repository, encoding it as base64.
export async function createBlob(
	accessToken: string,
	owner: string,
	repo: string,
	content: Blob
): Promise<string> {
	const url = `https://api.github.com/repos/${owner}/${repo}/git/blobs`; // GitHub API endpoint to create a blob
	const reader = new FileReader(); // Read the file content
	const base64 = await new Promise<string>((resolve) => {
		reader.onloadend = () => resolve(reader.result as string); // Convert file content to base64
		reader.readAsDataURL(content);
	});
	const base64content = base64.split(",")[1];

	const response = await fetchWithRetry(url, {
		method: "POST", // Use POST to create the blob
		headers: getJsonHeaders(accessToken),
		body: JSON.stringify({
			content: base64content,
			encoding: "base64",
		}),
	}, 'createImageBlob', { owner, repo, content: base64content });
	const data = await handleResponse(response); // Return the blob SHA
	return data.sha;
}

// Fetches the forked repository for the authenticated user.
export async function fetchForkedRepository(
	accessToken: string,
	owner: string,
	repo: string,
	yourGithubUsername: string
): Promise<any> {
	if (yourGithubUsername) {
		try {
			const directResponse = await fetchWithRetry(
				`https://api.github.com/repos/${yourGithubUsername}/${repo}`,
				{
					headers: getAuthHeaders(accessToken),
				},
				'getFork',
				{ owner, repo }
			);
			if (directResponse.ok) {
				const repoData = await handleResponse(directResponse);
				if (repoData?.fork) {
					return repoData;
				}
			}
		} catch {
			// Fall back to listing forks if direct access fails (e.g., custom fork repo name)
		}
	}

	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/forks?per_page=100`, // GitHub API endpoint to fetch forks
		{
			headers: getAuthHeaders(accessToken),
		},
		'listForks',
		{ owner, repo }
	);

	const forks = await handleResponse(response);
	const forkedRepo = forks.find(
		(fork: any) => fork.owner.login?.toLowerCase() === yourGithubUsername.toLowerCase() // Find the fork created by the current user
	);
	if (!forkedRepo) {
		throw new Error("Forked repository not found.");
	}

	return forkedRepo;
}

// Creates a Git tree and commits files in a GitHub repository.
export async function createTreeAndCommit(
	accessToken: string,
	owner: string,
	repo: string,
	baseTreeSha: string,
	files: { path: string; content?: string; sha?: string | null }[],
	branchName: string
): Promise<string> {
	const tree = files.map((file) => ({
		path: file.path,
		mode: "100644", // File permissions (100644 represents a non-executable file)
		type: "blob",
		...(file.sha !== undefined ? { sha: file.sha } : { content: file.content }), // sha: null deletes the file
	}));

	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/git/trees`, // GitHub API endpoint to create a tree
		{
			method: "POST",
			headers: getJsonHeaders(accessToken),
			body: JSON.stringify({
				base_tree: baseTreeSha,
				tree,
			}),
		},
		'createTree',
		{ owner, repo, baseTreeSha, files, branchName }
	);

	const treeData = await handleResponse(response); // Return the tree SHA
	return treeData.sha;
}

// Updates an existing branch in a GitHub repository by pointing it to a new commit SHA.
export async function updateBranch(
	accessToken: string,
	owner: string,
	repo: string,
	branchName: string,
	commitSha: string,
	force: boolean = true
): Promise<any> {
	const response = await fetchWithRetry(
		`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${branchName.split("/").map(encodeURIComponent).join("/")}`, // GitHub API endpoint to update a branch
		{
			method: "PATCH",
			headers: getJsonHeaders(accessToken),
			body: JSON.stringify({
				sha: commitSha, // Update the branch to point to the new commit
				force: force, // false: only fast-forward, so commits pushed in the meantime aren't dropped
			}),
		},
		'updateRef',
		{ owner, repo, branchName, commitSha, force }
	);

	return handleResponse(response); // Return the updated branch reference
}

// Creates a blob (file) for an image in a GitHub repository, encoding it as base64.
export async function createBlobForImage(
	accessToken: string,
	repoOwner: string,
	repoName: string,
	base64ImageContent: any
): Promise<string> {
	const response = await fetchWithRetry(
		`https://api.github.com/repos/${repoOwner}/${repoName}/git/blobs`, // GitHub API endpoint to create a blob for an image
		{
			method: "POST",
			headers: getJsonHeaders(accessToken),
			body: JSON.stringify({
				content: base64ImageContent,
				encoding: "base64",
			}),
		},
		'createImageBlob',
		{ owner: repoOwner, repo: repoName, content: base64ImageContent }
	);

	const data = await handleResponse(response); // Return the blob SHA
	return data.sha;
}