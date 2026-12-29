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
const BRANCH_PLAYTEST_RE = /<!-- branch-playtest:v1 verdict=(approve|changes) reviewer="([^"\r\n<>]{1,40})" id="([A-Z0-9]{5,20})" sha="([0-9a-f]{40})" -->/g;
const BRANCH_APPEAL_RE = /<!-- branch-appeal:v1 outcome=(granted|denied) reviewer="([^"\r\n<>]{1,40})" -->/g;
const BRANCH_UNDO_RE = /<!-- branch-undo:v1 what=(reopened|unpublished) reviewer="([^"\r\n<>]{1,40})" -->/g;
const BRANCH_REVIEW_RE = /<!-- branch-review:v1 action=(approved|rejected|changes) reviewer="([^"\r\n<>]{1,40})"(?: reason="(copy|ai|other)")?(?: sha="([0-9a-f]{40})")? -->/g;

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
		events.push({ event, at, ms: Number.isNaN(ms) ? 0 : ms });
	}
	return events.sort((a, b) => a.ms - b.ms);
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
	let clearedReason = null;
	let nudgedAt = null;
	let lastActionAt = null;

	for (const { event, at, ms } of events) {
		if (event.type === "nudge") {
			if (at) nudgedAt = at;
			continue;
		}
		triaged = true;
		if (at) lastActionAt = at;

		if (event.type === "review") {
			if (event.action === "changes") {
				changesRequests.push({ sha: event.sha, at, ms });
			} else if (event.action === "approved") {
				changesRequests = [];
				approvals.push({ sha: event.sha, at, ms });
			} else if (event.action === "rejected") {
				changesRequests = [];
				approvals = [];
				lastRejection = event.reason ?? "other";
				clearedReason = null;
			}
		} else if (event.type === "playtest") {
			playtestVotes.set(event.id, { verdict: event.verdict, sha: event.sha, at, ms });
		} else if (event.type === "appeal") {
			if (event.outcome === "granted") {
				if (lastRejection === "ai") clearedReason = "ai";
				lastRejection = null;
			}
		} else if (event.type === "undo") {
			if (event.what === "reopened") {
				changesRequests = [];
				approvals = [];
				playtestVotes.clear();
				if (lastRejection === "ai" || lastRejection === "copy") clearedReason = lastRejection;
				lastRejection = null;
			}
		}
	}

	const headCommitMs = headCommitAt ? Date.parse(headCommitAt) : NaN;
	const isOutdated = (entry) => {
		if (entry.sha) {
			return isCommitOutdated ? isCommitOutdated(entry.sha) : Boolean(headSha) && entry.sha !== headSha;
		}
		return entry.ms > 0 && !Number.isNaN(headCommitMs) && headCommitMs > entry.ms;
	};

	const votes = [...playtestVotes.values()].filter((v) => !isOutdated(v));
	const activeChanges = changesRequests.some((r) => !isOutdated(r)) || votes.some((v) => v.verdict === "changes");
	const activeApprovals = approvals.some((r) => !isOutdated(r))
		|| votes.filter((v) => v.verdict === "approve").length >= Math.max(1, playtestApprovalsNeeded);

	const status = activeChanges ? "changes_requested" : activeApprovals ? "approved" : "none";
	const addFlags = triaged ? ["Triaged"] : [];
	const eventAddFlags = [];
	const eventRemoveFlags = [];
	if (lastRejection === "ai") eventAddFlags.push("AI Concern");
	if (lastRejection === "copy") eventAddFlags.push("Plagiarism Risk");
	if (clearedReason === "ai") eventRemoveFlags.push("AI Concern");
	if (clearedReason === "copy") eventRemoveFlags.push("Plagiarism Risk");

	return {
		status,
		addFlags,
		eventAddFlags,
		eventRemoveFlags,
		nudgedAt,
		lastActionAt,
	};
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
