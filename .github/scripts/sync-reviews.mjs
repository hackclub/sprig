import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
	addLabels,
	ensureReviewLabels,
	getIssueLabels,
	getRepository,
	githubPaginated,
	githubRequest,
	hasLabel,
	isReviewCommitOutdated,
	readGitHubEvent,
	removeLabel,
	setStateLabel,
} from "./review-utils.mjs";
import {
	DEFAULT_BRANCH_APPS,
	DEFAULT_PLAYTEST_APPROVALS_NEEDED,
	combineReviewStatuses,
	earliestCheckTimestamp,
	findReReviewState,
	getActiveReviewCommits,
	getBranchActivityCommits,
	hasLegacyBranchReviewWithoutSha,
	isBranchBot,
	normalizeBranchApps,
	parseBranchEvent,
	reconcileBranchActivity,
	reconcileReviewStatus,
} from "./review-state.mjs";

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");

const { owner, repo } = getRepository();
const event = readGitHubEvent();

if (event.comment && !event.issue?.pull_request) {
	console.log("Issue comment is not on a pull request; skipping review sync.");
	process.exit(0);
}

const rolesPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../review-roles.json");
let reviewers = new Set();
let branchApps = DEFAULT_BRANCH_APPS;
let playtestApprovalsNeeded = DEFAULT_PLAYTEST_APPROVALS_NEEDED;
try {
	const roles = JSON.parse(readFileSync(rolesPath, "utf8"));
	reviewers = new Set([...(roles.maintainers ?? []), ...(roles.triagers ?? [])].map((u) => u.toLowerCase()));
	if (Array.isArray(roles.branchApps)) branchApps = normalizeBranchApps(roles.branchApps);
	if (Number.isInteger(roles.playtestApprovalsNeeded) && roles.playtestApprovalsNeeded > 0) {
		playtestApprovalsNeeded = roles.playtestApprovalsNeeded;
	}
} catch {
	console.warn("review-roles.json not found or invalid; review sync skipped.");
	process.exit(0);
}

if (event.comment && event.issue?.pull_request) {
	const issueNumber = event.issue.number;
	if (event.issue.state !== "open") {
		console.log(`PR #${issueNumber} is not open; skipping review sync.`);
		process.exit(0);
	}
	if (event.issue.draft) {
		console.log(`PR #${issueNumber} is a draft; skipping review sync.`);
		process.exit(0);
	}

	const labels = (event.issue.labels ?? []).map((l) => (typeof l === "string" ? l : l.name));
	if (!hasLabel(labels, "Submission")) {
		console.log(`PR #${issueNumber} is not labeled "Submission"; skipping.`);
		process.exit(0);
	}

	await ensureReviewLabels({ owner, repo, token });
	await syncSinglePR(issueNumber, { triggeringComment: event.comment });
	process.exit(0);
}

await ensureReviewLabels({ owner, repo, token });

const rawDispatched = process.env.SYNC_PR_NUMBER;
const dispatchedPr = rawDispatched ? parseInt(String(rawDispatched).replace(/\D/g, ""), 10) : null;
if (dispatchedPr && !Number.isNaN(dispatchedPr)) {
	await syncSinglePR(dispatchedPr);
	process.exit(0);
}

await syncAllOpenSubmissions();

async function resolveOutdatedCommitIds({ prNumber, reviews, comments, authorLogin, headSha }) {
	const pendingCommits = new Set([
		...getActiveReviewCommits({ reviews, reviewers, authorLogin, headSha }),
		...getBranchActivityCommits({ comments, branchApps, headSha }),
	]);
	const outdatedCommitIds = new Set();
	if (pendingCommits.size === 0) return outdatedCommitIds;

	const submissionFiles = await githubPaginated(token, `/repos/${owner}/${repo}/pulls/${prNumber}/files`);
	for (const commitId of pendingCommits) {
		const isOutdated = await isReviewCommitOutdated({
			owner,
			repo,
			token,
			prNumber,
			commitId,
			headSha,
			submissionFiles,
		});
		if (isOutdated) outdatedCommitIds.add(commitId);
	}
	return outdatedCommitIds;
}

async function getHeadCommitAt(headSha) {
	if (!headSha || !/^[0-9a-f]{40}$/i.test(headSha)) return null;
	try {
		const data = await githubRequest(token, "GET", `/repos/${owner}/${repo}/commits/${headSha}/check-runs?per_page=50`);
		const fromChecks = earliestCheckTimestamp(data?.check_runs);
		if (fromChecks) return fromChecks;
	} catch {}
	try {
		const statuses = await githubRequest(token, "GET", `/repos/${owner}/${repo}/commits/${headSha}/statuses?per_page=50`);
		return earliestCheckTimestamp(statuses);
	} catch {
		return null;
	}
}

function isLatestTriggeredEvent(triggeringComment, branch) {
	if (!triggeringComment || !isBranchEvent(triggeringComment)) return false;
	if (branch.lastEventId === null || triggeringComment.id === undefined || triggeringComment.id === null) {
		return false;
	}
	return String(branch.lastEventId) === String(triggeringComment.id);
}

async function syncSinglePR(prNumber, { triggeringComment = null } = {}) {
	const pull = await githubRequest(token, "GET", `/repos/${owner}/${repo}/pulls/${prNumber}`);
	if (pull.state !== "open" || pull.draft) return;
	const labels = await getIssueLabels({ owner, repo, token, issueNumber: prNumber });
	if (!hasLabel(labels, "Submission")) return;

	const [reviews, comments] = await Promise.all([
		githubPaginated(token, `/repos/${owner}/${repo}/pulls/${prNumber}/reviews`),
		githubPaginated(token, `/repos/${owner}/${repo}/issues/${prNumber}/comments`),
	]);
	const headSha = pull.head?.sha;
	const [outdatedCommitIds, headCommitAt] = await Promise.all([
		resolveOutdatedCommitIds({
			prNumber,
			reviews,
			comments,
			authorLogin: pull.user?.login,
			headSha,
		}),
		hasLegacyBranchReviewWithoutSha(comments, branchApps) ? getHeadCommitAt(headSha) : Promise.resolve(null),
	]);
	const isCommitOutdated = (cid) => !cid || (cid !== headSha && outdatedCommitIds.has(cid));
	const githubStatus = reconcileReviewStatus({
		reviews,
		reviewers,
		authorLogin: pull.user?.login,
		headSha,
		isCommitOutdated,
	});
	const branch = reconcileBranchActivity({
		comments,
		branchApps,
		headSha,
		headCommitAt,
		isCommitOutdated,
		playtestApprovalsNeeded,
	});
	const status = combineReviewStatuses(githubStatus, branch.status);
	const triggeredByLatest = isLatestTriggeredEvent(triggeringComment, branch);
	const addFlags = triggeredByLatest ? [...new Set([...branch.addFlags, ...branch.eventAddFlags])] : branch.addFlags;
	const removeFlags = triggeredByLatest ? [...branch.eventRemoveFlags] : [];
	const clearStaleOnAction = triggeredByLatest && (
		(branch.lastEventType === "review" && (branch.lastEventAction === "changes" || branch.lastEventAction === "approved"))
		|| branch.lastEventType === "playtest"
		|| (branch.lastEventType === "undo" && branch.lastEventAction === "reopened")
		|| (branch.lastEventType === "appeal" && branch.lastEventAction === "granted")
	);
	if (triggeredByLatest && ((branch.lastEventType === "undo" && branch.lastEventAction === "reopened") || (branch.lastEventType === "appeal" && branch.lastEventAction === "granted"))) {
		removeFlags.push("Needs Re-review");
	}

	const hasReReview = Boolean(findReReviewState({
		reviews,
		reviewers,
		comments,
		branchApps,
		authorLogin: pull.user?.login,
		headSha,
		headCommitAt,
		isCommitOutdated,
		branchOutdatedChanges: branch.outdatedChanges,
		combinedStatus: status,
	}));
	await applyReviewStatus({ issueNumber: prNumber, status, addFlags, removeFlags, clearStaleOnAction, hasReReview });
}

function isBranchEvent(comment) {
	if (!isBranchBot(comment?.user, branchApps)) return false;
	const event = parseBranchEvent(comment?.body);
	return Boolean(event && event.type !== "nudge");
}

async function syncAllOpenSubmissions() {
	let cursor = null;
	let hasNextPage = true;

	while (hasNextPage) {
		const query = `
			query($owner: String!, $repo: String!, $cursor: String) {
				repository(owner: $owner, name: $repo) {
					pullRequests(states: OPEN, first: 50, after: $cursor, labels: ["Submission"]) {
						pageInfo {
							hasNextPage
							endCursor
						}
						nodes {
							number
							headRefOid
							isDraft
							author { login }
							labels(first: 30) {
								nodes { name }
							}
							commits(last: 1) {
								nodes {
									commit {
										statusCheckRollup {
											contexts(first: 20) {
												nodes {
													__typename
													... on CheckRun { startedAt }
													... on StatusContext { createdAt }
												}
											}
										}
									}
								}
							}
							comments(last: 100) {
								totalCount
								nodes {
									databaseId
									body
									createdAt
									author { __typename login }
								}
							}
							reviews(last: 50) {
								totalCount
								nodes {
									state
									author { login }
									commit { oid }
									submittedAt
								}
							}
						}
					}
				}
			}
		`;

		const response = await fetch("https://api.github.com/graphql", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${token}`,
				"Content-Type": "application/json",
				"X-GitHub-Api-Version": "2022-11-28",
			},
			body: JSON.stringify({ query, variables: { owner, repo, cursor } }),
		});

		if (!response.ok) {
			throw new Error(`GraphQL request failed: ${response.status} ${await response.text()}`);
		}

		const data = await response.json();
		if (data.errors?.length) {
			throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`);
		}

		const prsData = data.data?.repository?.pullRequests;
		const nodes = prsData?.nodes ?? [];
		hasNextPage = prsData?.pageInfo?.hasNextPage ?? false;
		cursor = prsData?.pageInfo?.endCursor ?? null;

		for (const node of nodes) {
			if (node.isDraft) continue;
			const issueNumber = node.number;
			const commentNodes = (node.comments?.nodes ?? []).filter(Boolean);
			const reviewNodes = (node.reviews?.nodes ?? []).filter(Boolean);
			if (
				(typeof node.comments?.totalCount === "number" && node.comments.totalCount > commentNodes.length)
				|| (typeof node.reviews?.totalCount === "number" && node.reviews.totalCount > reviewNodes.length)
			) {
				// Prevent authors from pushing Branch review markers out of the GraphQL window with comment spam.
				try {
					await syncSinglePR(issueNumber);
				} catch (err) {
					console.error(`Failed to paginate and reconcile #${issueNumber}:`, err.message);
				}
				continue;
			}
			const reviews = reviewNodes.map((r) => ({
				state: r.state,
				user: { login: r.author?.login },
				commit_id: r.commit?.oid,
				submitted_at: r.submittedAt,
			}));
			const comments = commentNodes.map((c) => ({ ...c, id: c.databaseId ?? null }));
			const headCommitAt = earliestCheckTimestamp(node.commits?.nodes?.[0]?.commit?.statusCheckRollup?.contexts?.nodes);

			const outdatedCommitIds = await resolveOutdatedCommitIds({
				prNumber: issueNumber,
				reviews,
				comments,
				authorLogin: node.author?.login,
				headSha: node.headRefOid,
			});

			const isCommitOutdated = (cid) => !cid || (cid !== node.headRefOid && outdatedCommitIds.has(cid));
			const githubStatus = reconcileReviewStatus({
				reviews,
				reviewers,
				authorLogin: node.author?.login,
				headSha: node.headRefOid,
				isCommitOutdated,
			});
			const branch = reconcileBranchActivity({
				comments,
				branchApps,
				headSha: node.headRefOid,
				headCommitAt,
				isCommitOutdated,
				playtestApprovalsNeeded,
			});
			const status = combineReviewStatuses(githubStatus, branch.status);

			const hasReReview = Boolean(findReReviewState({
				reviews,
				reviewers,
				comments,
				branchApps,
				authorLogin: node.author?.login,
				headSha: node.headRefOid,
				headCommitAt,
				isCommitOutdated,
				branchOutdatedChanges: branch.outdatedChanges,
				combinedStatus: status,
			}));

			try {
				await applyReviewStatus({ issueNumber, status, addFlags: branch.addFlags, hasReReview });
			} catch (err) {
				console.error(`Failed to reconcile #${issueNumber}:`, err.message);
			}
		}
	}
}

async function applyReviewStatus({ issueNumber, status, addFlags = [], removeFlags = [], clearStaleOnAction = false, hasReReview = false }) {
	const labels = await getIssueLabels({ owner, repo, token, issueNumber });
	if (!hasLabel(labels, "Submission")) return;
	const flagsToRemove = new Set(removeFlags);
	if (status === "changes_requested" || status === "approved" || (status === "dismissed" && !hasReReview) || hasLabel(labels, "Failed")) {
		flagsToRemove.add("Needs Re-review");
	}
	if (clearStaleOnAction) {
		flagsToRemove.add("Stale");
	}
	const flagsToAdd = addFlags.filter((name) => !hasLabel(labels, name));
	if (flagsToAdd.length > 0) {
		await addLabels({ owner, repo, token, issueNumber, labels: flagsToAdd });
		console.log(`Reconciled #${issueNumber}: added ${flagsToAdd.join(", ")}.`);
	}
	for (const name of flagsToRemove) {
		if (!hasLabel(labels, name)) continue;
		await removeLabel({ owner, repo, token, issueNumber, label: name });
		console.log(`Reconciled #${issueNumber}: removed "${name}".`);
	}
	const shouldSetNeedsAuthor = status === "changes_requested"
		&& !hasLabel(labels, "Needs Author")
		&& (clearStaleOnAction || !hasLabel(labels, "Stale"));
	if (shouldSetNeedsAuthor) {
		await setStateLabel({ owner, repo, token, issueNumber, state: "Needs Author" });
		console.log(`Reconciled #${issueNumber}: set "Needs Author".`);
	} else if (status === "approved" && !hasLabel(labels, "Failed") && !hasLabel(labels, "Ready for Maintainer")) {
		await setStateLabel({ owner, repo, token, issueNumber, state: "Ready for Maintainer" });
		console.log(`Reconciled #${issueNumber}: set "Ready for Maintainer".`);
	} else if (status === "dismissed" || status === "none") {
		if (hasLabel(labels, "Ready for Maintainer") || (hasLabel(labels, "Needs Author") && !hasLabel(labels, "Failed"))) {
			await setStateLabel({ owner, repo, token, issueNumber, state: "Ready for Playtest" });
			console.log(`Reconciled #${issueNumber}: review dismissed or outdated, reset to "Ready for Playtest".`);
		}
	}
}
