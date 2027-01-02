import { hasLabel } from "./review-utils.mjs";

export function autoReviewLabelChanges({ labels, validationOk, eventAction, reviewStatus = "unknown" }) {
	const add = new Set(["Submission"]);
	const remove = new Set();

	if (validationOk) {
		add.add("Verified");
		remove.add("Failed");

		let targetState = "Ready for Playtest";
		if (reviewStatus === "approved") {
			targetState = "Ready for Maintainer";
		} else if (reviewStatus === "changes_requested") {
			targetState = "Needs Author";
		} else if (reviewStatus === "unknown" && hasLabel(labels, "Ready for Maintainer") && eventAction !== "synchronize") {
			targetState = "Ready for Maintainer";
		}

		add.add(targetState);
		if (targetState !== "Needs Author") remove.add("Needs Author");
		if (targetState !== "Ready for Playtest") remove.add("Ready for Playtest");
		if (targetState !== "Ready for Maintainer") remove.add("Ready for Maintainer");

		// "Claimed" is owned by assignment handlers in a separate concurrency lane.
		// Never copy it from this label snapshot.

		return {
			add: [...add],
			remove: [...remove].filter((label) => hasLabel(labels, label)),
			state: targetState,
			approvalInvalidated: eventAction === "synchronize" && hasLabel(labels, "Ready for Maintainer") && reviewStatus !== "approved",
		};
	} else {
		add.add("Failed");
		add.add("Needs Author");
		remove.add("Verified");
		remove.add("Ready for Playtest");
		remove.add("Ready for Maintainer");

		return {
			add: [...add],
			remove: [...remove].filter((label) => hasLabel(labels, label)),
			state: "Needs Author",
			approvalInvalidated: false,
		};
	}
}

export function getActiveReviews({ reviews, reviewers, authorLogin }) {
	if (!reviewers || reviewers.size === 0) return [];
	const lowerReviewers = new Set([...reviewers].map((u) => u.toLowerCase()));
	const lowerAuthor = authorLogin?.toLowerCase();

	const latestByReviewer = new Map();
	for (const review of reviews) {
		const login = review.user?.login?.toLowerCase();
		if (!login || !lowerReviewers.has(login) || login === lowerAuthor) continue;
		if (!["APPROVED", "CHANGES_REQUESTED", "DISMISSED"].includes(review.state)) continue;
		const previous = latestByReviewer.get(login);
		if (!previous || new Date(review.submitted_at).getTime() >= new Date(previous.submitted_at).getTime()) {
			latestByReviewer.set(login, review);
		}
	}

	return [...latestByReviewer.values()];
}

export function getActiveReviewCommits({ reviews, reviewers, authorLogin, headSha }) {
	const active = getActiveReviews({ reviews, reviewers, authorLogin });
	const commits = new Set();
	for (const r of active) {
		if ((r.state === "APPROVED" || r.state === "CHANGES_REQUESTED") && r.commit_id && r.commit_id !== headSha) {
			commits.add(r.commit_id);
		}
	}
	return [...commits];
}

export function reconcileReviewStatus({ reviews, reviewers, authorLogin, headSha, isCommitOutdated }) {
	if (!reviewers || reviewers.size === 0) return "unknown";

	// ponytail: missing commit ID or mismatch defaults to outdated; upgrade path is passing isCommitOutdated comparing game files
	const isOutdated = (commitId) =>
		!commitId || (isCommitOutdated ? isCommitOutdated(commitId) : Boolean(headSha) && commitId !== headSha);

	const active = getActiveReviews({ reviews, reviewers, authorLogin });
	if (active.some((r) => r.state === "CHANGES_REQUESTED" && !isOutdated(r.commit_id))) {
		return "changes_requested";
	}
	if (active.some((r) => r.state === "APPROVED" && Boolean(headSha) && !isOutdated(r.commit_id))) {
		return "approved";
	}
	if (active.some((r) => r.state === "DISMISSED")) {
		return "dismissed";
	}
	return "none";
}

export const DEFAULT_BRANCH_APPS = ["sprig-branch"];
export const DEFAULT_PLAYTEST_APPROVALS_NEEDED = 2;

const BRANCH_BOT_SUFFIX = /\[bot\]$/i;
const MAX_BRANCH_COMMENT_CHARS = 20_000;
const BRANCH_PLAYTEST_RE = /<!-- branch-playtest:v1 verdict=(approve|changes) reviewer="([^"\r\n<>\u0000-\u001f\u007f]{1,40})" id="([A-Z0-9]{5,20})" sha="([0-9a-f]{40})" -->/g;
const BRANCH_APPEAL_RE = /<!-- branch-appeal:v1 outcome=(granted|denied) reviewer="([^"\r\n<>\u0000-\u001f\u007f]{1,40})" -->/g;
const BRANCH_UNDO_RE = /<!-- branch-undo:v1 what=(reopened|unpublished) reviewer="([^"\r\n<>\u0000-\u001f\u007f]{1,40})" -->/g;
const BRANCH_REVIEW_RE = /<!-- branch-review:v1 action=(approved|rejected|changes) reviewer="([^"\r\n<>\u0000-\u001f\u007f]{1,40})"(?: reason="(copy|ai|other)")?(?: sha="([0-9a-f]{40})")? -->/g;

export function isGitHubActionsBot(actor) {
	if (!actor) return false;
	const isBot = actor.type === "Bot" || actor.__typename === "Bot";
	return Boolean(isBot && typeof actor.login === "string" && actor.login.replace(BRANCH_BOT_SUFFIX, "").toLowerCase() === "github-actions");
}

export function normalizeBranchApps(branchApps = DEFAULT_BRANCH_APPS) {
	if (!Array.isArray(branchApps)) return [];
	return branchApps
		.filter((app) => typeof app === "string" && app.trim().length > 0)
		.map((app) => app.trim().replace(BRANCH_BOT_SUFFIX, "").toLowerCase());
}

export function isBranchBot(actor, branchApps = DEFAULT_BRANCH_APPS) {
	const allowed = normalizeBranchApps(branchApps);
	if (!actor || allowed.length === 0) return false;
	const isBot = actor.type === "Bot" || actor.__typename === "Bot";
	if (!isBot || typeof actor.login !== "string") return false;
	const login = actor.login.replace(BRANCH_BOT_SUFFIX, "").toLowerCase();
	return allowed.includes(login);
}

/** Picks the earliest server-assigned GitHub check timestamp so git committer dates cannot be forged. */
export function earliestCheckTimestamp(contexts) {
	let earliestMs = Infinity;
	let earliestIso = null;
	for (const ctx of contexts ?? []) {
		const raw = ctx?.startedAt ?? ctx?.started_at ?? ctx?.createdAt ?? ctx?.created_at ?? null;
		if (typeof raw !== "string") continue;
		const ms = Date.parse(raw);
		if (!Number.isNaN(ms) && ms < earliestMs) {
			earliestMs = ms;
			earliestIso = raw;
		}
	}
	return earliestIso;
}

function lastMatch(text, regex) {
	let found = null;
	for (const match of text.matchAll(regex)) found = match;
	return found;
}

export function parseBranchEvent(body) {
	const text = typeof body === "string" ? body.slice(0, MAX_BRANCH_COMMENT_CHARS) : "";
	if (!text) return null;
	const playtest = lastMatch(text, BRANCH_PLAYTEST_RE);
	if (playtest) return { type: "playtest", verdict: playtest[1], reviewer: playtest[2], id: playtest[3], sha: playtest[4] };
	const appeal = lastMatch(text, BRANCH_APPEAL_RE);
	if (appeal) return { type: "appeal", outcome: appeal[1], reviewer: appeal[2] };
	const undo = lastMatch(text, BRANCH_UNDO_RE);
	if (undo) return { type: "undo", what: undo[1], reviewer: undo[2] };
	const review = lastMatch(text, BRANCH_REVIEW_RE);
	if (review) return { type: "review", action: review[1], reviewer: review[2], reason: review[3] ?? null, sha: review[4] ?? null };
	if (text.includes("<!-- branch-nudge:v1 -->")) return { type: "nudge" };
	return null;
}

function getBranchEvents(comments, branchApps) {
	const events = [];
	for (const comment of comments ?? []) {
		const actor = comment?.user ?? comment?.author;
		if (!isBranchBot(actor, branchApps)) continue;
		const event = parseBranchEvent(comment.body);
		if (!event) continue;
		const at = comment.created_at ?? comment.createdAt ?? null;
		const ms = at ? Date.parse(at) : 0;
		events.push({ id: comment.id ?? null, event, at, ms: Number.isNaN(ms) ? 0 : ms });
	}
	return events.sort((a, b) => a.ms - b.ms || (Number(a.id) || 0) - (Number(b.id) || 0));
}

export function getBranchActivityCommits({ comments, branchApps = DEFAULT_BRANCH_APPS, headSha }) {
	const commits = new Set();
	for (const { event } of getBranchEvents(comments, branchApps)) {
		if ((event.type === "review" && (event.action === "changes" || event.action === "approved")) || event.type === "playtest") {
			if (event.sha && event.sha !== headSha) commits.add(event.sha);
		}
	}
	return [...commits];
}

export function hasLegacyBranchReviewWithoutSha(comments, branchApps = DEFAULT_BRANCH_APPS) {
	return getBranchEvents(comments, branchApps).some(({ event }) => event.type === "review" && !event.sha);
}

export function reconcileBranchActivity({
	comments,
	branchApps = DEFAULT_BRANCH_APPS,
	headSha,
	headCommitAt = null,
	isCommitOutdated,
	playtestApprovalsNeeded = DEFAULT_PLAYTEST_APPROVALS_NEEDED,
}) {
	const events = getBranchEvents(comments, branchApps);
	let triaged = false;
	let changesRequests = [];
	let approvals = [];
	const playtestVotes = new Map();
	let lastRejection = null;
	let eventAddFlags = [];
	let eventRemoveFlags = [];
	let lastEventId = null;
	let lastEventType = null;
	let lastEventAction = null;
	let nudgedAt = null;
	let lastActionAt = null;

	for (const { id, event, at, ms } of events) {
		if (event.type === "nudge") {
			if (at) nudgedAt = at;
			continue;
		}
		triaged = true;
		if (at) lastActionAt = at;
		lastEventId = id;
		lastEventType = event.type;
		lastEventAction = event.action ?? event.verdict ?? event.outcome ?? event.what ?? null;
		eventAddFlags = [];
		eventRemoveFlags = [];

		if (event.type === "review") {
			if (event.action === "changes") {
				changesRequests.push({ sha: event.sha, at, ms, reviewer: event.reviewer, kind: "changes" });
			} else if (event.action === "approved") {
				changesRequests = [];
				approvals.push({ sha: event.sha, at, ms });
			} else if (event.action === "rejected") {
				changesRequests = [];
				approvals = [];
				playtestVotes.clear();
				lastRejection = event.reason ?? "other";
				if (lastRejection === "ai") eventAddFlags = ["AI Concern"];
				else if (lastRejection === "copy") eventAddFlags = ["Plagiarism Risk"];
			}
		} else if (event.type === "playtest") {
			playtestVotes.set(event.id, { verdict: event.verdict, sha: event.sha, at, ms, reviewer: event.reviewer, kind: "playtest" });
		} else if (event.type === "appeal") {
			if (event.outcome === "granted") {
				playtestVotes.clear();
				if (lastRejection === "ai") eventRemoveFlags = ["AI Concern"];
				lastRejection = null;
			}
		} else if (event.type === "undo") {
			if (event.what === "reopened") {
				changesRequests = [];
				approvals = [];
				playtestVotes.clear();
				if (lastRejection === "ai") eventRemoveFlags = ["AI Concern"];
				else if (lastRejection === "copy") eventRemoveFlags = ["Plagiarism Risk"];
				lastRejection = null;
			}
		}
	}

	const headCommitMs = headCommitAt ? Date.parse(headCommitAt) : NaN;
	const isOutdated = (entry) => {
		if (entry.sha) {
			if (headSha && entry.sha === headSha) return false;
			return isCommitOutdated ? isCommitOutdated(entry.sha) : Boolean(headSha) && entry.sha !== headSha;
		}
		return entry.ms > 0 && !Number.isNaN(headCommitMs) && headCommitMs > entry.ms;
	};

	const allVotes = [...playtestVotes.values()];
	const votes = allVotes.filter((v) => !isOutdated(v));
	const outdatedChanges = [
		...changesRequests.filter((r) => isOutdated(r)),
		...allVotes.filter((v) => v.verdict === "changes" && isOutdated(v)),
	];
	const activeChanges = changesRequests.some((r) => !isOutdated(r)) || votes.some((v) => v.verdict === "changes");
	const activeApprovals = approvals.some((r) => !isOutdated(r))
		|| votes.filter((v) => v.verdict === "approve").length >= Math.max(1, playtestApprovalsNeeded);

	const status = activeChanges ? "changes_requested" : activeApprovals ? "approved" : "none";
	const addFlags = triaged ? ["Triaged"] : [];

	return {
		status,
		addFlags,
		eventAddFlags,
		eventRemoveFlags,
		lastEventId,
		lastEventType,
		lastEventAction,
		outdatedChanges,
		nudgedAt,
		lastActionAt,
	};
}

/**
 * Finds whether the author updated the game after a prior change request (GitHub review or Branch comment)
 * with no active approval or current change request superseding it.
 */
export function findReReviewState({
	reviews,
	reviewers,
	comments,
	branchApps = DEFAULT_BRANCH_APPS,
	authorLogin,
	headSha,
	headCommitAt = null,
	isCommitOutdated,
	branchOutdatedChanges = null,
	combinedStatus,
}) {
	if (combinedStatus === "changes_requested" || combinedStatus === "approved") return null;

	const isOutdatedSha = (cid) => {
		if (!cid) return false;
		if (headSha && cid === headSha) return false;
		return isCommitOutdated ? isCommitOutdated(cid) : Boolean(headSha) && cid !== headSha;
	};

	const entries = [];
	const lowerAuthor = authorLogin?.toLowerCase();
	for (const review of getActiveReviews({ reviews: reviews ?? [], reviewers, authorLogin })) {
		if (review.state !== "CHANGES_REQUESTED") continue;
		if (!review.commit_id || !isOutdatedSha(review.commit_id)) continue;
		const at = review.submitted_at ?? null;
		const ms = at ? Date.parse(at) : 0;
		entries.push({
			source: "github",
			kind: "changes",
			reviewer: review.user?.login ?? "reviewer",
			sha: review.commit_id,
			at,
			ms: Number.isNaN(ms) ? 0 : ms,
		});
	}

	const branchOutdated = branchOutdatedChanges ?? reconcileBranchActivity({
		comments,
		branchApps,
		headSha,
		headCommitAt,
		isCommitOutdated,
	}).outdatedChanges;
	for (const item of branchOutdated ?? []) {
		entries.push({
			source: "branch",
			kind: item.kind ?? "changes",
			reviewer: item.reviewer ?? "reviewer",
			sha: item.sha ?? null,
			at: item.at ?? null,
			ms: item.ms ?? 0,
		});
	}

	if (entries.length === 0) return null;
	entries.sort((a, b) => a.ms - b.ms);
	const latest = entries.at(-1);
	const reviewerNames = [...new Set(entries.map((e) => e.reviewer).filter(Boolean))];
	const githubReviewers = [
		...new Set(
			entries
				.filter((e) => e.source === "github" && /^[A-Za-z0-9-]+$/.test(String(e.reviewer ?? "")) && e.reviewer.toLowerCase() !== lowerAuthor)
				.map((e) => e.reviewer),
		),
	];
	const shaPart = latest.sha ? latest.sha.slice(0, 12) : "nosha";
	return {
		cycleKey: `${shaPart}-${latest.ms || 0}`,
		sinceSha: latest.sha ?? null,
		sinceAt: latest.at ?? null,
		latestReviewer: latest.reviewer,
		latestKind: latest.kind,
		reviewers: reviewerNames,
		githubReviewers,
	};
}

/** Selects commits pushed after a prior review, falling back to commit date when force-pushed or missing SHA. */
export function selectCommitsSinceReview(commits, { sinceSha = null, sinceAt = null } = {}) {
	const list = Array.isArray(commits) ? commits : [];
	if (list.length === 0) return [];
	if (sinceSha) {
		const idx = list.findIndex((c) => c.sha === sinceSha);
		if (idx >= 0) return list.slice(idx + 1);
	}
	if (sinceAt) {
		const cutoff = Date.parse(sinceAt);
		if (!Number.isNaN(cutoff)) {
			const newer = list.filter((c) => {
				const raw = c.commit?.committer?.date ?? c.commit?.author?.date ?? c.date ?? "";
				const ms = Date.parse(raw);
				return !Number.isNaN(ms) && ms > cutoff;
			});
			if (newer.length > 0) return newer;
		}
	}
	return list.slice(-1);
}

export function combineReviewStatuses(githubStatus, branchStatus) {
	if (githubStatus === "changes_requested" || branchStatus === "changes_requested") return "changes_requested";
	if (githubStatus === "approved" || branchStatus === "approved") return "approved";
	if (githubStatus === "dismissed") return "dismissed";
	if (githubStatus === "unknown" && (!branchStatus || branchStatus === "none")) return "unknown";
	return "none";
}

export function duplicateSubmissionNumbers(pullRequests, authorLogin) {
	return pullRequests
		.filter((pullRequest) => pullRequest.state === "open")
		.filter((pullRequest) => pullRequest.user?.login?.toLowerCase() === authorLogin.toLowerCase())
		.filter((pullRequest) => pullRequest.labels?.some((label) => {
			const name = typeof label === "string" ? label : label.name;
			return name?.toLowerCase() === "submission";
		}))
		.map((pullRequest) => pullRequest.number);
}
