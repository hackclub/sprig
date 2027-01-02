import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
	DUPLICATE_CLOSE_AFTER_DAYS,
	DUPLICATE_LABEL,
	LEGACY_DUPLICATE_LABEL,
	DUPLICATE_NOTICE_MARKER,
	parseOlderNotice,
} from "./duplicate-detection.mjs";
import { DEFAULT_BRANCH_APPS, isBranchBot, normalizeBranchApps, parseBranchEvent } from "./review-state.mjs";
import {
	MAINTAINER_REMINDER_MARKER,
	STALE_REMINDER_MARKER,
	addLabels,
	daysBetween,
	ensureReviewLabels,
	getIssueLabels,
	getRepository,
	githubPaginated,
	githubRequest,
	hasLabel,
	removeLabel,
} from "./review-utils.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rolesPath = path.resolve(__dirname, "../review-roles.json");
let roles = { maintainers: [], triagers: [], branchApps: DEFAULT_BRANCH_APPS };
try {
	roles = JSON.parse(readFileSync(rolesPath, "utf8"));
} catch {
	console.warn("review-roles.json not found or invalid, role pings will be skipped.");
}
const branchApps = Array.isArray(roles.branchApps) ? normalizeBranchApps(roles.branchApps) : DEFAULT_BRANCH_APPS;

const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");

const { owner, repo } = getRepository();
await ensureReviewLabels({ owner, repo, token });

const openPulls = await githubPaginated(token, `/repos/${owner}/${repo}/pulls?state=open&sort=updated&direction=asc`);

const closedDuplicateNumbers = new Set();

function hasDuplicateState(labels) {
	return hasLabel(labels, DUPLICATE_LABEL) || hasLabel(labels, LEGACY_DUPLICATE_LABEL);
}

async function removeDuplicateLabels(issueNumber) {
	await removeLabel({ owner, repo, token, issueNumber, label: DUPLICATE_LABEL });
	await removeLabel({ owner, repo, token, issueNumber, label: LEGACY_DUPLICATE_LABEL });
}

for (const pullRequest of openPulls) {
	const issueNumber = pullRequest.number;
	const labels = await getIssueLabels({ owner, repo, token, issueNumber });
	if (!hasLabel(labels, "Submission")) continue;
	if (hasLabel(labels, "Keep Open")) continue;

	if (hasDuplicateState(labels) && (await handleOlderDuplicate(pullRequest, labels))) continue;

	if (hasLabel(labels, "Needs Author") || hasLabel(labels, "Failed")) {
		await handleNeedsAuthor(pullRequest, labels);
		continue;
	}

	if (hasLabel(labels, "Ready for Maintainer")) {
		await handleReadyForMaintainer(pullRequest);
		continue;
	}

	if (hasLabel(labels, "Claimed")) {
		await handleClaimed(pullRequest);
		continue;
	}

	await handleUntouchedSubmission(pullRequest, labels);
}

async function handleOlderDuplicate(pullRequest, labels) {
	const comments = await githubPaginated(token, `/repos/${owner}/${repo}/issues/${pullRequest.number}/comments`);
	const notice = comments.find((comment) => comment.body?.includes(DUPLICATE_NOTICE_MARKER));
	const parsed = parseOlderNotice(notice?.body);
	if (!parsed) {
		const authorLogin = pullRequest.user?.login?.toLowerCase();
		const hasOlderDuplicates = openPulls.some(
			(pr) =>
				pr.number !== pullRequest.number &&
				!closedDuplicateNumbers.has(pr.number) &&
				pr.user?.login?.toLowerCase() === authorLogin &&
				pr.labels?.some((label) => label.name === DUPLICATE_LABEL || label.name === LEGACY_DUPLICATE_LABEL)
		);
		if (!hasOlderDuplicates) {
			await removeDuplicateLabels(pullRequest.number);
		}
		return false;
	}
	const { latestNumber, since } = parsed;

	const latest = await githubRequest(token, "GET", `/repos/${owner}/${repo}/pulls/${latestNumber}`).catch(() => null);
	if (!latest || latest.state !== "open" || latest.draft) {
		await removeDuplicateLabels(pullRequest.number);
		return false;
	}

	const reviewerEngaged =
		(pullRequest.assignees ?? []).length > 0 ||
		hasLabel(labels, "Claimed") ||
		hasLabel(labels, "Triaged") ||
		hasLabel(labels, "Ready for Maintainer");
	if (reviewerEngaged) return false;

	if (daysBetween(since) < DUPLICATE_CLOSE_AFTER_DAYS) return true;

	await commentOnce({
		issueNumber: pullRequest.number,
		marker: "<!-- sprig-duplicate-auto-close -->",
		body: `Closing this older submission so your newer PR (#${latestNumber}) can move forward. If you would rather keep this game instead, close #${latestNumber} and ask in #sprig on Slack (with your PR number) or tag \`@LucasHT22\` here to reopen this PR.`,
	});
	await githubRequest(token, "PATCH", `/repos/${owner}/${repo}/issues/${pullRequest.number}`, { state: "closed" });
	closedDuplicateNumbers.add(pullRequest.number);

	const authorLogin = pullRequest.user?.login?.toLowerCase();
	const stillDuplicated = openPulls.some(
		(pr) =>
			pr.number !== latestNumber &&
			!closedDuplicateNumbers.has(pr.number) &&
			pr.user?.login?.toLowerCase() === authorLogin &&
			pr.labels?.some((label) => label.name === DUPLICATE_LABEL || label.name === LEGACY_DUPLICATE_LABEL)
	);
	if (!stillDuplicated) {
		await removeDuplicateLabels(latestNumber);
	}
	return true;
}

async function handleNeedsAuthor(pullRequest, labels) {
	const needsAuthorTime = await latestLabelTime(pullRequest.number, "Needs Author");
	const failedTime = await latestLabelTime(pullRequest.number, "Failed");
	let since = newestDate([needsAuthorTime, failedTime].filter(Boolean));
	if (!since) return;

	const authorLogin = pullRequest.user?.login;
	const lastAuthorActivity = await latestAuthorActivityTime(pullRequest.number, authorLogin);
	if (lastAuthorActivity && new Date(lastAuthorActivity).getTime() > new Date(since).getTime()) {
		since = lastAuthorActivity;
	}

	// `since` marks the start of the current inactivity cycle (label time or latest author comment).
	// Markers are keyed on it so a new cycle after author activity gets its own reminder.
	const cycle = since;
	const age = daysBetween(since);
	if (age >= 14) {
		await commentOnce({
			issueNumber: pullRequest.number,
			marker: `<!-- sprig-auto-close-${cycle} -->`,
			body: "Closing this submission for now since there has been no activity for 14 days. Whenever you want to return to it, push your fixes and ask in #sprig on Slack (with your PR number) or tag `@LucasHT22` here to reopen it. We would love to see your game in the gallery!",
		});
		await githubRequest(token, "PATCH", `/repos/${owner}/${repo}/issues/${pullRequest.number}`, {
			state: "closed",
		});
		return;
	}

	if (age >= 7) {
		await addLabels({ owner, repo, token, issueNumber: pullRequest.number, labels: ["Stale"] });
		const comments = await githubPaginated(token, `/repos/${owner}/${repo}/issues/${pullRequest.number}/comments`);
		const cycleMs = new Date(cycle).getTime();
		const nudgedByBranch = comments.some(
			(comment) =>
				isBranchBot(comment.user, branchApps)
				&& parseBranchEvent(comment.body)?.type === "nudge"
				&& new Date(comment.created_at).getTime() >= cycleMs,
		);
		if (!nudgedByBranch) {
			await commentOnce({
				issueNumber: pullRequest.number,
				marker: `<!-- sprig-stale-reminder-${cycle} -->`,
				body: "Just checking in! This submission has been waiting for updates for 7 days. Whenever you have time, push your fixes so we can get your game reviewed. If there is no response after 14 days, the PR will close automatically, but you can always ask in #sprig on Slack (with your PR number) or tag `@LucasHT22` here to reopen it whenever you are ready!",
			});
		}
	} else if (hasLabel(labels, "Stale")) {
		await removeLabel({ owner, repo, token, issueNumber: pullRequest.number, label: "Stale" });
	}
}

function newestDate(dates) {
	return dates
		.filter(Boolean)
		.filter((d) => !Number.isNaN(new Date(d).getTime()))
		.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null;
}

async function handleReadyForMaintainer(pullRequest) {
	const since = await latestLabelTime(pullRequest.number, "Ready for Maintainer");
	if (!since || daysBetween(since) < 7) return;
	const pings = roles.maintainers.map(u => `@${u}`).join(" ") || "maintainers";
	await commentOnce({
		issueNumber: pullRequest.number,
		marker: MAINTAINER_REMINDER_MARKER,
		body: `This submission has been ready for maintainer review for 7 days. ${pings}, could one of you take a look?`,
	});
}

async function handleClaimed(pullRequest) {
	const since = pullRequest.updated_at;
	if (daysBetween(since) < 3) return;

	const assignees = (pullRequest.assignees || []).map(a => a.login);
	if (assignees.length > 0) {
		await githubRequest(token, "DELETE", `/repos/${owner}/${repo}/issues/${pullRequest.number}/assignees`, {
			assignees
		});
	}

	await removeLabel({ owner, repo, token, issueNumber: pullRequest.number, label: "Claimed" });
	await commentOnce({
		issueNumber: pullRequest.number,
		marker: "<!-- sprig-unclaim-stale -->",
		body: "Releasing review claim back to the queue because there has been no activity for 3 days.",
	});
}

async function handleUntouchedSubmission(pullRequest, labels) {
	if (hasLabel(labels, "Stale")) {
		const authorLogin = pullRequest.user?.login;
		const lastAuthorActivity = await latestAuthorActivityTime(pullRequest.number, authorLogin);
		const staleTime = await latestLabelTime(pullRequest.number, "Stale");
		if (lastAuthorActivity && staleTime && new Date(lastAuthorActivity).getTime() > new Date(staleTime).getTime()) {
			await removeLabel({ owner, repo, token, issueNumber: pullRequest.number, label: "Stale" });
			if (!hasLabel(labels, "Ready for Playtest")) {
				await addLabels({ owner, repo, token, issueNumber: pullRequest.number, labels: ["Ready for Playtest"] });
			}
		}
		return;
	}

	if (daysBetween(pullRequest.created_at) < 30) {
		return;
	}

	const lastActivity = await latestSubmissionActivityTime(pullRequest);
	if (daysBetween(lastActivity) >= 30) {
		await addLabels({ owner, repo, token, issueNumber: pullRequest.number, labels: ["Stale"] });
		await commentOnce({
			issueNumber: pullRequest.number,
			marker: STALE_REMINDER_MARKER,
			body: "This submission hasn't had any activity in over 30 days. Marking as Stale to get reviewer attention. If your submission is ready for review, ask in #sprig on Slack (with your PR number) or tag `@LucasHT22` here.",
		});
	}
}

async function latestLabelTime(issueNumber, labelName) {
	const events = await githubPaginated(token, `/repos/${owner}/${repo}/issues/${issueNumber}/events`);
	const matching = events
		.filter((event) => event.event === "labeled" && event.label?.name?.toLowerCase() === labelName.toLowerCase())
		.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
	return matching[0]?.created_at ?? null;
}

async function latestAuthorActivityTime(issueNumber, authorLogin) {
	if (!authorLogin) return null;
	const lowerAuthor = authorLogin.toLowerCase();
	const maintainerLogins = new Set([...roles.maintainers, ...roles.triagers].map((u) => u.toLowerCase()));
	try {
		const [comments, commits] = await Promise.all([
			githubPaginated(token, `/repos/${owner}/${repo}/issues/${issueNumber}/comments`),
			githubPaginated(token, `/repos/${owner}/${repo}/pulls/${issueNumber}/commits`),
		]);
		const authorComments = comments
			.filter((c) => c.user?.login?.toLowerCase() === lowerAuthor)
			.map((c) => c.created_at);
		const authorCommits = commits
			.filter((c) => {
				const isAuthor = c.author?.login?.toLowerCase() === lowerAuthor;
				const isCommitter = c.committer?.login?.toLowerCase() === lowerAuthor;
				const gitAuthorName = c.commit?.author?.name?.toLowerCase();
				const isGitAuthor = gitAuthorName && gitAuthorName === lowerAuthor;
				const isUnlinkedAuthor = !c.author?.login && !maintainerLogins.has(c.committer?.login?.toLowerCase());
				return isAuthor || isCommitter || isGitAuthor || isUnlinkedAuthor;
			})
			.map((c) => c.commit?.author?.date || c.commit?.committer?.date)
			.filter(Boolean);
		return newestDate([...authorComments, ...authorCommits]);
	} catch {
		return null;
	}
}

async function latestSubmissionActivityTime(pullRequest) {
	const fallback = pullRequest.created_at;
	const authorLogin = pullRequest.user?.login;
	const lowerAuthor = authorLogin?.toLowerCase();
	const maintainerLogins = new Set([...roles.maintainers, ...roles.triagers].map((u) => u.toLowerCase()));
	try {
		const [comments, commits] = await Promise.all([
			githubPaginated(token, `/repos/${owner}/${repo}/issues/${pullRequest.number}/comments`),
			githubPaginated(token, `/repos/${owner}/${repo}/pulls/${pullRequest.number}/commits`),
		]);
		const humanComments = comments
			.filter((c) => c.user?.type !== "Bot")
			.map((c) => c.created_at);
		const authorCommits = commits
			.filter((c) => {
				if (!lowerAuthor) return true;
				const isAuthor = c.author?.login?.toLowerCase() === lowerAuthor;
				const isCommitter = c.committer?.login?.toLowerCase() === lowerAuthor;
				const gitAuthorName = c.commit?.author?.name?.toLowerCase();
				const isGitAuthor = gitAuthorName && gitAuthorName === lowerAuthor;
				const isUnlinkedAuthor = !c.author?.login && !maintainerLogins.has(c.committer?.login?.toLowerCase());
				return isAuthor || isCommitter || isGitAuthor || isUnlinkedAuthor;
			})
			.map((c) => c.commit?.author?.date || c.commit?.committer?.date)
			.filter(Boolean);
		return newestDate([...humanComments, ...authorCommits, fallback]);
	} catch {
		return pullRequest.updated_at ?? fallback;
	}
}

async function commentOnce({ issueNumber, marker, body }) {
	const comments = await githubPaginated(token, `/repos/${owner}/${repo}/issues/${issueNumber}/comments`);
	const alreadyCommented = comments.some((comment) => comment.body?.includes(marker));
	if (alreadyCommented) return;
	await githubRequest(token, "POST", `/repos/${owner}/${repo}/issues/${issueNumber}/comments`, {
		body: `${marker}\n${body}`,
	});
}
