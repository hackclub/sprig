import { describe, expect, it, vi } from "vitest";
import {
	autoReviewLabelChanges,
	combineReviewStatuses,
	earliestCheckTimestamp,
	findReReviewState,
	getActiveReviewCommits,
	getActiveReviews,
	getBranchActivityCommits,
	hasLegacyBranchReviewWithoutSha,
	isBranchBot,
	isGitHubActionsBot,
	normalizeBranchApps,
	parseBranchEvent,
	reconcileBranchActivity,
	reconcileReviewStatus,
	selectCommitsSinceReview,
} from "./review-state.mjs";
import { isReviewCommitOutdated, isSafeHttpsUrl, nextActionFromState, rereviewCycleMarker, sanitizeNoticeText } from "./review-utils.mjs";

describe("autoReviewLabelChanges", () => {
	it("sets Ready for Playtest on passing validation for new submissions", () => {
		const changes = autoReviewLabelChanges({
			labels: [],
			validationOk: true,
			eventAction: "opened",
		});
		expect(changes.state).toBe("Ready for Playtest");
		expect(changes.add).toContain("Ready for Playtest");
		expect(changes.add).toContain("Verified");
		expect(changes.remove).not.toContain("Ready for Maintainer");
		expect(changes.approvalInvalidated).toBe(false);
	});

	it("preserves Ready for Maintainer on passing validation for non-synchronize events when status unknown", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified", "Ready for Maintainer"],
			validationOk: true,
			eventAction: "workflow_dispatch",
		});
		expect(changes.state).toBe("Ready for Maintainer");
		expect(changes.add).toContain("Ready for Maintainer");
		expect(changes.add).not.toContain("Ready for Playtest");
		expect(changes.remove).not.toContain("Ready for Maintainer");
		expect(changes.approvalInvalidated).toBe(false);
	});

	it("resets Ready for Maintainer to Ready for Playtest when reviewStatus is none", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified", "Ready for Maintainer"],
			validationOk: true,
			eventAction: "edited",
			reviewStatus: "none",
		});
		expect(changes.state).toBe("Ready for Playtest");
		expect(changes.remove).toContain("Ready for Maintainer");
	});

	it("resets Ready for Maintainer to Ready for Playtest when reviewStatus is dismissed", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified", "Ready for Maintainer"],
			validationOk: true,
			eventAction: "edited",
			reviewStatus: "dismissed",
		});
		expect(changes.state).toBe("Ready for Playtest");
		expect(changes.remove).toContain("Ready for Maintainer");
	});

	it("sets Ready for Maintainer when reviewStatus is approved", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified"],
			validationOk: true,
			eventAction: "synchronize",
			reviewStatus: "approved",
		});
		expect(changes.state).toBe("Ready for Maintainer");
		expect(changes.add).toContain("Ready for Maintainer");
		expect(changes.approvalInvalidated).toBe(false);
	});

	it("sets Needs Author when reviewStatus is changes_requested", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified", "Ready for Playtest"],
			validationOk: true,
			eventAction: "workflow_dispatch",
			reviewStatus: "changes_requested",
		});
		expect(changes.state).toBe("Needs Author");
		expect(changes.add).toContain("Needs Author");
		expect(changes.remove).toContain("Ready for Playtest");
	});

	it("invalidates Ready for Maintainer and resets to Ready for Playtest on synchronize", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified", "Ready for Maintainer"],
			validationOk: true,
			eventAction: "synchronize",
		});
		expect(changes.state).toBe("Ready for Playtest");
		expect(changes.add).toContain("Ready for Playtest");
		expect(changes.remove).toContain("Ready for Maintainer");
		expect(changes.approvalInvalidated).toBe(true);
	});

	it("resets Needs Author to Ready for Playtest on synchronize when reviewStatus is none", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified", "Needs Author"],
			validationOk: true,
			eventAction: "synchronize",
			reviewStatus: "none",
		});
		expect(changes.state).toBe("Ready for Playtest");
		expect(changes.add).toContain("Ready for Playtest");
		expect(changes.remove).toContain("Needs Author");
	});

	it("removes Ready for Maintainer and sets Needs Author on failed validation", () => {
		const changes = autoReviewLabelChanges({
			labels: ["Submission", "Verified", "Ready for Maintainer"],
			validationOk: false,
			eventAction: "workflow_dispatch",
		});
		expect(changes.state).toBe("Needs Author");
		expect(changes.remove).toContain("Ready for Maintainer");
		expect(changes.add).toContain("Needs Author");
		expect(changes.add).toContain("Failed");
	});
});

describe("reconcileReviewStatus", () => {
	const reviewers = new Set(["LucasHT22", "SSoggyTacoMan", "Swamstick911"]);
	const headSha = "abc1234";

	it("returns changes_requested when a reviewer requested changes on current head", () => {
		const reviews = [
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: headSha, submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("changes_requested");
	});

	it("returns none when changes were requested on an earlier commit", () => {
		const reviews = [
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: "olderSha", submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("none");
	});

	it("returns approved when approval is on headSha and changes were requested on an earlier commit", () => {
		const reviews = [
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: "olderSha", submitted_at: "2026-10-04T09:00:00Z" },
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: headSha, submitted_at: "2026-10-04T09:05:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("approved");
	});

	it("prioritizes changes_requested over approval from another reviewer", () => {
		const reviews = [
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: headSha, submitted_at: "2026-10-04T09:05:00Z" },
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: headSha, submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("changes_requested");
	});

	it("returns approved when a reviewer approved current head and no changes requested", () => {
		const reviews = [
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: headSha, submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("approved");
	});

	it("returns none when approval was on an older commit", () => {
		const reviews = [
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: "olderSha", submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("none");
	});

	it("ignores reviews from PR author and unlisted users", () => {
		const reviews = [
			{ user: { login: "author1" }, state: "APPROVED", commit_id: headSha, submitted_at: "2026-10-04T09:00:00Z" },
			{ user: { login: "randomUser" }, state: "CHANGES_REQUESTED", commit_id: headSha, submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("none");
	});

	it("returns dismissed when approval was dismissed", () => {
		const reviews = [
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: headSha, submitted_at: "2026-10-04T09:00:00Z" },
			{ user: { login: "LucasHT22" }, state: "DISMISSED", commit_id: headSha, submitted_at: "2026-10-04T09:10:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("dismissed");
	});

	it("returns dismissed even when a dismissal was on an older commit", () => {
		const reviews = [
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: "olderSha", submitted_at: "2026-10-04T09:00:00Z" },
			{ user: { login: "LucasHT22" }, state: "DISMISSED", commit_id: "olderSha", submitted_at: "2026-10-04T09:10:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "author1", headSha });
		expect(status).toBe("dismissed");
	});

	it("matches reviewer and author logins case-insensitively", () => {
		const reviews = [
			{ user: { login: "ssoggytacoman" }, state: "CHANGES_REQUESTED", commit_id: headSha, submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({ reviews, reviewers, authorLogin: "AUTHOR1", headSha });
		expect(status).toBe("changes_requested");
	});

	it("returns unknown when reviewers set is empty or undefined", () => {
		expect(reconcileReviewStatus({ reviews: [], reviewers: null, authorLogin: "author1", headSha })).toBe("unknown");
	});

	it("preserves changes_requested across non-game commits when isCommitOutdated is false", () => {
		const reviews = [
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: "mergeSha", submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({
			reviews,
			reviewers,
			authorLogin: "author1",
			headSha,
			isCommitOutdated: (cid) => cid !== "mergeSha",
		});
		expect(status).toBe("changes_requested");
	});

	it("preserves approved across non-game commits when isCommitOutdated is false", () => {
		const reviews = [
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: "mergeSha", submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({
			reviews,
			reviewers,
			authorLogin: "author1",
			headSha,
			isCommitOutdated: (cid) => cid !== "mergeSha",
		});
		expect(status).toBe("approved");
	});

	it("resets changes_requested to none when isCommitOutdated is true", () => {
		const reviews = [
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: "olderSha", submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({
			reviews,
			reviewers,
			authorLogin: "author1",
			headSha,
			isCommitOutdated: () => true,
		});
		expect(status).toBe("none");
	});

	it("treats null or missing commit_id as outdated even with custom isCommitOutdated", () => {
		const reviews = [
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: null, submitted_at: "2026-10-04T09:00:00Z" },
		];
		const status = reconcileReviewStatus({
			reviews,
			reviewers,
			authorLogin: "author1",
			headSha,
			isCommitOutdated: () => false,
		});
		expect(status).toBe("none");
	});
});

describe("getActiveReviews and getActiveReviewCommits", () => {
	it("filters out non-reviewers, author, and non-actionable review states", () => {
		const reviews = [
			{ user: { login: "random" }, state: "APPROVED", commit_id: "sha1", submitted_at: "2026-10-04T09:00:00Z" },
			{ user: { login: "author1" }, state: "APPROVED", commit_id: "sha1", submitted_at: "2026-10-04T09:00:00Z" },
			{ user: { login: "SSoggyTacoMan" }, state: "COMMENTED", commit_id: "sha1", submitted_at: "2026-10-04T09:00:00Z" },
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: "sha2", submitted_at: "2026-10-04T10:00:00Z" },
			{ user: { login: "LucasHT22" }, state: "APPROVED", commit_id: "sha3", submitted_at: "2026-10-04T11:00:00Z" },
		];
		const active = getActiveReviews({ reviews, reviewers: new Set(["ssoggytacoman", "lucasht22"]), authorLogin: "author1" });
		expect(active).toHaveLength(2);
		expect(active.map((r) => r.user.login)).toEqual(["SSoggyTacoMan", "LucasHT22"]);

		const commits = getActiveReviewCommits({
			reviews,
			reviewers: new Set(["ssoggytacoman", "lucasht22"]),
			authorLogin: "author1",
			headSha: "sha3",
		});
		expect(commits).toEqual(["sha2"]);
	});
});

describe("isReviewCommitOutdated", () => {
	it("returns false when commitId matches headSha or either is missing", async () => {
		expect(await isReviewCommitOutdated({ commitId: "abc", headSha: "abc" })).toBe(false);
		expect(await isReviewCommitOutdated({ commitId: null, headSha: "abc" })).toBe(false);
		expect(await isReviewCommitOutdated({ commitId: "abc", headSha: null })).toBe(false);
	});

	it("returns false when file blob SHA at commitId matches headSha", async () => {
		const originalFetch = globalThis.fetch;
		globalThis.fetch = vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			text: async () => JSON.stringify({ sha: "blobSha1" }),
		});

		try {
			const outdated = await isReviewCommitOutdated({
				owner: "hackclub",
				repo: "sprig",
				token: "token",
				prNumber: 123,
				commitId: "sha1",
				headSha: "sha2",
				submissionFiles: [{ filename: "games/my-game.js", sha: "blobSha1" }],
			});
			expect(outdated).toBe(false);
		} finally {
			globalThis.fetch = originalFetch;
		}
	});

	it("returns true when file blob SHA at commitId differs from headSha", async () => {
		const originalFetch = globalThis.fetch;
		globalThis.fetch = vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			text: async () => JSON.stringify({ sha: "differentBlobSha" }),
		});

		try {
			const outdated = await isReviewCommitOutdated({
				owner: "hackclub",
				repo: "sprig",
				token: "token",
				prNumber: 123,
				commitId: "sha1",
				headSha: "sha2",
				submissionFiles: [{ filename: "games/my-game.js", sha: "blobSha1" }],
			});
			expect(outdated).toBe(true);
		} finally {
			globalThis.fetch = originalFetch;
		}
	});

	it("returns true as safe fallback when contents request throws", async () => {
		const originalFetch = globalThis.fetch;
		globalThis.fetch = vi.fn().mockRejectedValue(new Error("Network error"));

		try {
			const outdated = await isReviewCommitOutdated({
				owner: "hackclub",
				repo: "sprig",
				token: "token",
				prNumber: 123,
				commitId: "sha1",
				headSha: "sha2",
				submissionFiles: [{ filename: "games/my-game.js", sha: "blobSha1" }],
			});
			expect(outdated).toBe(true);
		} finally {
			globalThis.fetch = originalFetch;
		}
	});
});

describe("Branch activity reconciliation", () => {
	const headSha = "a".repeat(40);
	const oldSha = "b".repeat(40);
	const branchApps = ["sprig-branch"];
	const branchComment = (body, createdAt, login = "sprig-branch[bot]") => ({
		user: { login, type: "Bot" },
		body,
		created_at: createdAt,
	});

	it("trusts only configured Branch bot accounts", () => {
		expect(isBranchBot({ login: "sprig-branch[bot]", type: "Bot" }, branchApps)).toBe(true);
		expect(isBranchBot({ login: "sprig-branch", __typename: "Bot" }, branchApps)).toBe(true);
		expect(isBranchBot({ login: "sprig-branch", type: "User" }, branchApps)).toBe(false);
		expect(isBranchBot({ login: "vercel[bot]", type: "Bot" }, branchApps)).toBe(false);
		expect(isBranchBot({ login: "sprig-branch[bot]", type: "Bot" }, [])).toBe(false);
	});

	it("parses review, playtest, appeal, undo, and nudge markers", () => {
		expect(parseBranchEvent(`Note\n<!-- branch-review:v1 action=changes reviewer="Robin T." -->`)).toEqual({
			type: "review",
			action: "changes",
			reviewer: "Robin T.",
			reason: null,
			sha: null,
		});
		expect(parseBranchEvent(`Note\n<!-- branch-review:v1 action=changes reviewer="Robin T." sha="${headSha}" -->`)).toEqual({
			type: "review",
			action: "changes",
			reviewer: "Robin T.",
			reason: null,
			sha: headSha,
		});
		expect(parseBranchEvent(`<!-- branch-review:v1 action=rejected reviewer="Lee M." reason="ai" sha="${headSha}" -->`)).toEqual({
			type: "review",
			action: "rejected",
			reviewer: "Lee M.",
			reason: "ai",
			sha: headSha,
		});
		expect(parseBranchEvent(`<!-- branch-playtest:v1 verdict=approve reviewer="Sam R." id="U0ABC123" sha="${headSha}" -->`)).toEqual({
			type: "playtest",
			verdict: "approve",
			reviewer: "Sam R.",
			id: "U0ABC123",
			sha: headSha,
		});
		expect(parseBranchEvent(`<!-- branch-appeal:v1 outcome=granted reviewer="Lee M." -->`)).toEqual({
			type: "appeal",
			outcome: "granted",
			reviewer: "Lee M.",
		});
		expect(parseBranchEvent(`<!-- branch-undo:v1 what=reopened reviewer="Lee M." -->`)).toEqual({
			type: "undo",
			what: "reopened",
			reviewer: "Lee M.",
		});
		expect(parseBranchEvent(`Hi!\n<!-- branch-nudge:v1 -->`)).toEqual({ type: "nudge" });
	});

	it("keeps Needs Author for current Branch change requests and clears after newer commits", () => {
		const withSha = [branchComment(`<!-- branch-review:v1 action=changes reviewer="Robin T." sha="${headSha}" -->`, "2026-12-28T01:00:00Z")];
		expect(reconcileBranchActivity({ comments: withSha, branchApps, headSha })).toMatchObject({
			status: "changes_requested",
			addFlags: ["Triaged"],
			eventAddFlags: [],
			eventRemoveFlags: [],
		});

		const outdatedSha = [branchComment(`<!-- branch-review:v1 action=changes reviewer="Robin T." sha="${oldSha}" -->`, "2026-12-28T01:00:00Z")];
		expect(getBranchActivityCommits({ comments: outdatedSha, branchApps, headSha })).toEqual([oldSha]);
		expect(reconcileBranchActivity({ comments: outdatedSha, branchApps, headSha })).toMatchObject({
			status: "none",
			addFlags: ["Triaged"],
		});
		expect(reconcileBranchActivity({ comments: outdatedSha, branchApps, headSha, isCommitOutdated: () => false }).status).toBe("changes_requested");

		const legacy = [branchComment(`<!-- branch-review:v1 action=changes reviewer="Robin T." -->`, "2026-12-28T01:00:00Z")];
		expect(hasLegacyBranchReviewWithoutSha(legacy, branchApps)).toBe(true);
		expect(reconcileBranchActivity({ comments: legacy, branchApps, headSha, headCommitAt: "2026-12-27T01:00:00Z" }).status).toBe("changes_requested");
		expect(reconcileBranchActivity({ comments: legacy, branchApps, headSha, headCommitAt: "2026-12-29T01:00:00Z" }).status).toBe("none");
	});

	it("tracks Branch playtest votes per tester and prioritizes changes over approvals", () => {
		const onePass = [branchComment(`<!-- branch-playtest:v1 verdict=approve reviewer="Sam R." id="U0AAA111" sha="${headSha}" -->`, "2026-12-28T01:00:00Z")];
		expect(reconcileBranchActivity({ comments: onePass, branchApps, headSha }).status).toBe("none");

		const sameTesterTwice = [
			...onePass,
			branchComment(`<!-- branch-playtest:v1 verdict=approve reviewer="Sam R." id="U0AAA111" sha="${headSha}" -->`, "2026-12-28T02:00:00Z"),
		];
		expect(reconcileBranchActivity({ comments: sameTesterTwice, branchApps, headSha }).status).toBe("none");

		const twoPasses = [
			...onePass,
			branchComment(`<!-- branch-playtest:v1 verdict=approve reviewer="Dee O." id="U0BBB222" sha="${headSha}" -->`, "2026-12-28T02:00:00Z"),
		];
		expect(reconcileBranchActivity({ comments: twoPasses, branchApps, headSha })).toMatchObject({
			status: "approved",
			addFlags: ["Triaged"],
		});

		const passThenFail = [
			...twoPasses,
			branchComment(`<!-- branch-playtest:v1 verdict=changes reviewer="Kay P." id="U0CCC333" sha="${headSha}" -->`, "2026-12-28T03:00:00Z"),
		];
		expect(reconcileBranchActivity({ comments: passThenFail, branchApps, headSha }).status).toBe("changes_requested");
	});

	it("clears AI Concern on reopen or granted appeal and ignores forged markers", () => {
		const rejectedAndReopened = [
			branchComment(`<!-- branch-review:v1 action=rejected reviewer="Robin T." reason="ai" sha="${headSha}" -->`, "2026-12-28T01:00:00Z"),
			branchComment(`<!-- branch-undo:v1 what=reopened reviewer="Lee M." -->`, "2026-12-28T02:00:00Z"),
		];
		expect(reconcileBranchActivity({ comments: rejectedAndReopened, branchApps, headSha })).toMatchObject({
			status: "none",
			addFlags: ["Triaged"],
			eventAddFlags: [],
			eventRemoveFlags: ["AI Concern"],
		});

		const rejectedAndAppealed = [
			branchComment(`<!-- branch-review:v1 action=rejected reviewer="Robin T." reason="ai" sha="${headSha}" -->`, "2026-12-28T01:00:00Z"),
			branchComment(`<!-- branch-appeal:v1 outcome=granted reviewer="Lee M." -->`, "2026-12-28T02:00:00Z"),
		];
		expect(reconcileBranchActivity({ comments: rejectedAndAppealed, branchApps, headSha })).toMatchObject({
			status: "none",
			addFlags: ["Triaged"],
			eventAddFlags: [],
			eventRemoveFlags: ["AI Concern"],
		});

		const forged = [
			{ user: { login: "stranger", type: "User" }, body: `<!-- branch-review:v1 action=changes reviewer="Robin T." sha="${headSha}" -->`, created_at: "2026-12-28T01:00:00Z" },
			branchComment(`<!-- branch-review:v1 action=rejected reviewer="Robin T." reason="copy" sha="${headSha}" -->`, "2026-12-28T02:00:00Z", "vercel[bot]"),
		];
		expect(reconcileBranchActivity({ comments: forged, branchApps, headSha })).toMatchObject({
			status: "none",
			addFlags: [],
			eventAddFlags: [],
			eventRemoveFlags: [],
			nudgedAt: null,
			lastActionAt: null,
		});
	});

	it("keeps AI Concern / Plagiarism Risk flag changes scoped to the latest event only", () => {
		const rejectedThenReopenedThenVote = [
			{ id: 1, ...branchComment(`<!-- branch-review:v1 action=rejected reviewer="Robin T." reason="ai" sha="${headSha}" -->`, "2026-12-28T01:00:00Z") },
			{ id: 2, ...branchComment(`<!-- branch-undo:v1 what=reopened reviewer="Lee M." -->`, "2026-12-28T02:00:00Z") },
			{ id: 3, ...branchComment(`<!-- branch-playtest:v1 verdict=approve reviewer="Sam R." id="U0AAA111" sha="${headSha}" -->`, "2026-12-28T03:00:00Z") },
		];
		expect(reconcileBranchActivity({ comments: rejectedThenReopenedThenVote, branchApps, headSha })).toMatchObject({
			eventAddFlags: [],
			eventRemoveFlags: [],
			lastEventId: 3,
			lastEventType: "playtest",
			lastEventAction: "approve",
		});

		const rejectedThenAppeal = [
			{ id: 10, ...branchComment(`<!-- branch-review:v1 action=rejected reviewer="Robin T." reason="ai" sha="${headSha}" -->`, "2026-12-28T01:00:00Z") },
			{ id: 11, ...branchComment(`<!-- branch-playtest:v1 verdict=approve reviewer="Sam R." id="U0AAA111" sha="${headSha}" -->`, "2026-12-28T01:30:00Z") },
			{ id: 12, ...branchComment(`<!-- branch-appeal:v1 outcome=granted reviewer="Lee M." -->`, "2026-12-28T02:00:00Z") },
		];
		expect(reconcileBranchActivity({ comments: rejectedThenAppeal, branchApps, headSha })).toMatchObject({
			status: "none",
			eventAddFlags: [],
			eventRemoveFlags: ["AI Concern"],
			lastEventId: 12,
			lastEventType: "appeal",
			lastEventAction: "granted",
		});

		const rejectedOnly = [
			{ id: 20, ...branchComment(`<!-- branch-review:v1 action=rejected reviewer="Robin T." reason="copy" sha="${headSha}" -->`, "2026-12-28T01:00:00Z") },
		];
		expect(reconcileBranchActivity({ comments: rejectedOnly, branchApps, headSha })).toMatchObject({
			eventAddFlags: ["Plagiarism Risk"],
			eventRemoveFlags: [],
			lastEventId: 20,
		});
	});

	it("tracks Branch nudges without marking a PR triaged", () => {
		const nudged = [branchComment(`Hi @author!\n<!-- branch-nudge:v1 -->`, "2026-12-28T05:00:00Z")];
		expect(reconcileBranchActivity({ comments: nudged, branchApps, headSha })).toMatchObject({
			status: "none",
			addFlags: [],
			eventAddFlags: [],
			eventRemoveFlags: [],
			nudgedAt: "2026-12-28T05:00:00Z",
			lastActionAt: null,
		});
	});

	it("detects updates after outdated change requests and ignores non-game updates or active reviews", () => {
		const reviewers = new Set(["LucasHT22", "SSoggyTacoMan"]);
		const ghOutdated = [
			{ user: { login: "SSoggyTacoMan" }, state: "CHANGES_REQUESTED", commit_id: oldSha, submitted_at: "2026-12-28T01:00:00Z" },
		];
		const branchOutdated = [
			branchComment(`<!-- branch-playtest:v1 verdict=changes reviewer="Robin T." id="U0AAA111" sha="${oldSha}" -->`, "2026-12-28T02:00:00Z"),
		];
		const reReview = findReReviewState({
			reviews: ghOutdated,
			reviewers,
			comments: branchOutdated,
			branchApps,
			authorLogin: "author1",
			headSha,
			combinedStatus: "none",
		});
		expect(reReview).toEqual({
			cycleKey: `${oldSha.slice(0, 12)}-${Date.parse("2026-12-28T02:00:00Z")}`,
			sinceSha: oldSha,
			sinceAt: "2026-12-28T02:00:00Z",
			latestReviewer: "Robin T.",
			latestKind: "playtest",
			reviewers: ["SSoggyTacoMan", "Robin T."],
			githubReviewers: ["SSoggyTacoMan"],
		});

		expect(findReReviewState({
			reviews: ghOutdated,
			reviewers,
			comments: branchOutdated,
			branchApps,
			authorLogin: "author1",
			headSha,
			isCommitOutdated: () => false,
			combinedStatus: "changes_requested",
		})).toBeNull();

		expect(findReReviewState({
			reviews: ghOutdated,
			reviewers,
			comments: [],
			branchApps,
			authorLogin: "author1",
			headSha,
			combinedStatus: "approved",
		})).toBeNull();

		expect(findReReviewState({
			reviews: [{ user: { login: "SSoggyTacoMan" }, state: "DISMISSED", commit_id: oldSha, submitted_at: "2026-12-28T03:00:00Z" }],
			reviewers,
			comments: [],
			branchApps,
			authorLogin: "author1",
			headSha,
			combinedStatus: "dismissed",
		})).toBeNull();

		expect(nextActionFromState("Ready for Playtest", ["Ready for Playtest", "Needs Re-review"])).toBe("Reviewer re-review");
		expect(nextActionFromState("Ready for Playtest", ["Ready for Playtest"])).toBe("Reviewer playtest");
	});

	it("selects commits since review and sanitizes untrusted notice text", () => {
		const commits = [
			{ sha: oldSha, commit: { message: "initial", committer: { date: "2026-12-28T01:00:00Z" } } },
			{ sha: "c".repeat(40), commit: { message: "fix level 2", committer: { date: "2026-12-27T01:00:00Z" } } },
			{ sha: headSha, commit: { message: "polish", committer: { date: "2026-12-29T01:00:00Z" } } },
		];
		expect(selectCommitsSinceReview(commits, { sinceSha: oldSha, sinceAt: "2026-12-28T02:00:00Z" }).map((c) => c.sha)).toEqual(["c".repeat(40), headSha]);
		expect(selectCommitsSinceReview(commits, { sinceSha: "d".repeat(40), sinceAt: "2026-12-28T02:00:00Z" }).map((c) => c.sha)).toEqual([headSha]);
		expect(selectCommitsSinceReview(commits, { sinceSha: "d".repeat(40), sinceAt: "2026-12-30T02:00:00Z" }).map((c) => c.sha)).toEqual([headSha]);

		expect(rereviewCycleMarker("abc-123<!--evil-->")).toBe("<!-- sprig-rereview-cycle:abc-123-evil- -->");
		expect(sanitizeNoticeText("Fix @everyone `code` <!-- sprig-auto-review -->\nsecond line")).toBe("Fix @\u200beveryone 'code' &lt;!-- sprig-auto-review --&gt;");
		expect(sanitizeNoticeText("![t](https://evil.tld/x.png) [phish](http://bad.tld)\\")).toBe("!&#91;t&#93;(https:\u200b//evil.tld/x.png) &#91;phish&#93;(http:\u200b//bad.tld)&#92;");
		expect(sanitizeNoticeText("spoof\u202ejavascript://alert(1)")).toBe("spoofjavascript:\u200b//alert(1)");
		expect(isSafeHttpsUrl("https://sprig.hackclub.com/editor?review=true")).toBe(true);
		expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
		expect(isSafeHttpsUrl("https://evil.tld/a)b")).toBe(false);
		expect(isGitHubActionsBot({ login: "github-actions[bot]", type: "Bot" })).toBe(true);
		expect(isGitHubActionsBot({ login: "github-actions", __typename: "Bot" })).toBe(true);
		expect(isGitHubActionsBot({ login: "github-actions", type: "User" })).toBe(false);
		expect(isGitHubActionsBot({ login: "vercel[bot]", type: "Bot" })).toBe(false);

		// Same-second Branch events break ties deterministically by numeric comment ID.
		const sameSecond = [
			{ id: 102, ...branchComment(`<!-- branch-undo:v1 what=reopened reviewer="Lee M." -->`, "2026-12-28T01:00:00Z") },
			{ id: 101, ...branchComment(`<!-- branch-review:v1 action=rejected reviewer="Robin T." reason="ai" sha="${headSha}" -->`, "2026-12-28T01:00:00Z") },
		];
		expect(reconcileBranchActivity({ comments: sameSecond, branchApps, headSha })).toMatchObject({
			eventAddFlags: [],
			eventRemoveFlags: ["AI Concern"],
			lastEventId: 102,
			lastEventType: "undo",
			lastEventAction: "reopened",
		});
	});

	it("combines GitHub review and Branch statuses safely", () => {
		expect(combineReviewStatuses("approved", "changes_requested")).toBe("changes_requested");
		expect(combineReviewStatuses("changes_requested", "approved")).toBe("changes_requested");
		expect(combineReviewStatuses("none", "approved")).toBe("approved");
		expect(combineReviewStatuses("dismissed", "none")).toBe("dismissed");
		expect(combineReviewStatuses("unknown", "none")).toBe("unknown");
		expect(combineReviewStatuses("unknown", "changes_requested")).toBe("changes_requested");
	});

	it("picks the earliest server-assigned check timestamp and ignores malformed branchApps or huge comments", () => {
		expect(earliestCheckTimestamp([
			{ startedAt: "2026-12-29T04:22:00Z" },
			{ createdAt: "2026-12-29T04:21:42Z" },
			{ started_at: "not-a-date" },
		])).toBe("2026-12-29T04:21:42Z");
		expect(earliestCheckTimestamp([])).toBeNull();
		expect(normalizeBranchApps(["", "  ", 42, "Sprig-Branch[bot]"])).toEqual(["sprig-branch"]);
		expect(isBranchBot({ login: "sprig-branch[bot]", type: "Bot" }, ["", null])).toBe(false);
		expect(parseBranchEvent(`${"x".repeat(25_000)}<!-- branch-review:v1 action=changes reviewer="Robin T." -->`)).toBeNull();
		expect(reconcileBranchActivity({
			comments: [{ user: { login: "sprig-branch[bot]", type: "Bot" }, body: `<!-- branch-review:v1 action=changes reviewer="Robin T." -->`, created_at: null }],
			branchApps,
			headSha,
			headCommitAt: "2026-12-29T04:21:42Z",
		}).status).toBe("changes_requested");
	});
});
