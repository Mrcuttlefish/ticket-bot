/**
 * Polls in server exports and imports (`polls.jsonl`, one poll per line with its votes). Exports are for the server's
 * owner only, and include who voted in anonymous polls and who made them.
 */

const { types } = require('../validation');
const {
	RESULTS, sanitizePoll,
} = require('./options');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EXPORT_BATCH = 20;
const VOTES_BATCH = 1000;

/** Every poll of a server as JSON lines, deleted ones included. */
async function* exportPolls(client, guildId) {
	let cursor;
	while (true) {
		const polls = await client.prisma.poll.findMany({
			include: { votes: { orderBy: { createdAt: 'asc' } } },
			orderBy: { id: 'asc' },
			take: EXPORT_BATCH,
			where: { guildId },
			...(cursor && {
				cursor: { id: cursor },
				skip: 1,
			}),
		});
		for (const {
			guildId: _, ...poll
		} of polls) {
			poll.votes = poll.votes.map(({
				createdAt, option, userId,
			}) => ({
				createdAt,
				option,
				userId,
			}));
			yield JSON.stringify(poll) + '\n';
		}
		if (polls.length < EXPORT_BATCH) return;
		cursor = polls[polls.length - 1].id;
	}
}

const date = (value, field) => {
	const parsed = new Date(value);
	if (typeof value !== 'string' || Number.isNaN(parsed.getTime())) throw new Error(`Invalid value for "${field}": expected a date`);
	return parsed;
};
const optional = (check, value, field) => (value === null || value === undefined ? null : check(value, field));

/**
 * Check a line of polls.jsonl. Only known fields are kept.
 * @param {string} line
 * @param {(channelId: string) => boolean} ownChannel whether a channel is in this server
 */
function parsePoll(line, ownChannel) {
	const raw = JSON.parse(line);
	if (typeof raw?.id !== 'string' || !UUID.test(raw.id)) throw new Error('Invalid value for "id"');
	if (!RESULTS.includes(raw.results)) throw new Error('Invalid value for "results"');
	const {
		anonymous, maxChoices, options, question, results,
	} = sanitizePoll({
		anonymous: raw.anonymous,
		channel: raw.channelId,
		maxChoices: raw.maxChoices,
		options: raw.options,
		question: raw.question,
		results: raw.results,
	});
	const poll = {
		anonymous,
		channelId: raw.channelId,
		closedAt: optional(date, raw.closedAt, 'closedAt'),
		closedById: optional(types.snowflake, raw.closedById, 'closedById'),
		closesAt: optional(date, raw.closesAt, 'closesAt'),
		createdAt: date(raw.createdAt, 'createdAt'),
		createdById: types.snowflake(raw.createdById, 'createdById'),
		deletedAt: optional(date, raw.deletedAt, 'deletedAt'),
		deletedById: optional(types.snowflake, raw.deletedById, 'deletedById'),
		id: raw.id.toLowerCase(),
		maxChoices,
		messageId: optional(types.snowflake, raw.messageId, 'messageId'),
		options,
		question,
		results,
	};
	// the bot only edits messages in this server
	if (!ownChannel(poll.channelId)) poll.closedAt ??= new Date();
	const seen = new Set();
	const votes = (Array.isArray(raw.votes) ? raw.votes : []).map((vote, i) => {
		const clean = {
			createdAt: date(vote?.createdAt, `votes[${i}].createdAt`),
			option: types.int(vote?.option, `votes[${i}].option`, { max: options.length - 1 }),
			pollId: poll.id,
			userId: types.snowflake(vote?.userId, `votes[${i}].userId`),
		};
		const key = `${clean.userId}/${clean.option}`;
		if (seen.has(key)) throw new Error(`Invalid value for "votes[${i}]": the same vote is there twice`);
		seen.add(key);
		return clean;
	});
	return {
		poll,
		votes,
	};
}

/**
 * Importing replaces the server's data, but never its polls: that would lose who voted in them. Take them before the
 * server's data is deleted, and put them back with writePolls.
 * @param {import('@prisma/client').Prisma.TransactionClient} tx
 * @param {string} guildId
 */
async function takePolls(tx, guildId) {
	const polls = await tx.poll.findMany({
		include: { votes: true },
		where: { guildId },
	});
	return polls.map(({
		votes, ...poll
	}) => ({
		poll,
		votes,
	}));
}

/**
 * @param {import('@prisma/client').Prisma.TransactionClient} tx
 * @param {string} guildId
 * @param {{ poll: object, votes: object[] }[]} polls
 */
async function writePolls(tx, guildId, polls) {
	if (polls.length === 0) return;
	await tx.poll.createMany({
		data: polls.map(({ poll }) => ({
			...poll,
			guildId,
		})),
	});
	const votes = polls.flatMap(entry => entry.votes);
	for (let i = 0; i < votes.length; i += VOTES_BATCH) {
		await tx.pollVote.createMany({ data: votes.slice(i, i + VOTES_BATCH) });
	}
}

module.exports = {
	exportPolls,
	parsePoll,
	takePolls,
	writePolls,
};
