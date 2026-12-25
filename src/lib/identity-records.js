/**
 * Who anonymous people were, kept after their tickets and polls are deleted.
 *
 * Aidan's rule for everything anonymous: it must be possible to find out who someone is if it's needed for safety or
 * legal reasons. Resetting a server, deleting a category and importing a backup delete tickets (and a reset deletes
 * polls), and members with Manage Server can do the first two. So before the data is deleted, who the anonymous people
 * in it were is copied to a table that isn't linked to the server's data. Only IDs and times are kept, never what they
 * wrote.
 *
 * Never show these, except in the owner's export (`identities.jsonl`) and to someone with access to the database.
 */

const { PLACEHOLDER_IDS } = require('./tickets/anonymous');

const BATCH = 1000;

/**
 * - `TICKET_OPENED`, `TICKET_CLAIMED`, `TICKET_CLOSED`: `recordId` is the ticket's ID, `reference` its number
 * - `MESSAGE`: `recordId` is the message's ID, `reference` the ticket's ID
 * - `POLL_CREATED`, `POLL_VOTED`: `recordId` is the poll's ID, `reference` its message's ID, `option` the index voted for
 */
const KINDS = Object.freeze({
	MESSAGE: 'MESSAGE',
	POLL_CREATED: 'POLL_CREATED',
	POLL_VOTED: 'POLL_VOTED',
	TICKET_CLAIMED: 'TICKET_CLAIMED',
	TICKET_CLOSED: 'TICKET_CLOSED',
	TICKET_OPENED: 'TICKET_OPENED',
});

/** @returns {Promise<object[]>} */
async function findInTickets(tx, where) {
	const staffHidden = { OR: [{ anonymousStaff: true }, { category: { anonymous: true } }] };
	const tickets = await tx.ticket.findMany({
		select: {
			anonymousCreatorId: true,
			anonymousStaff: true,
			category: { select: { anonymous: true } },
			claimedById: true,
			closedAt: true,
			closedById: true,
			createdAt: true,
			createdById: true,
			id: true,
			number: true,
		},
		where: {
			AND: [
				where,
				{ OR: [{ anonymousCreatorId: { not: null } }, ...staffHidden.OR] },
			],
		},
	});
	const records = [];
	const creators = new Map();
	for (const ticket of tickets) {
		creators.set(ticket.id, ticket.createdById);
		const add = (kind, userId, createdAt) => records.push({
			createdAt,
			kind,
			recordId: ticket.id,
			reference: `#${ticket.number}`,
			userId,
		});
		if (ticket.anonymousCreatorId) add(KINDS.TICKET_OPENED, ticket.anonymousCreatorId, ticket.createdAt);
		if (!ticket.anonymousStaff && !ticket.category?.anonymous) continue;
		const isStaff = id => id && id !== ticket.createdById;
		if (isStaff(ticket.claimedById)) add(KINDS.TICKET_CLAIMED, ticket.claimedById, ticket.createdAt);
		if (isStaff(ticket.closedById)) add(KINDS.TICKET_CLOSED, ticket.closedById, ticket.closedAt ?? ticket.createdAt);
	}

	const addMessage = message => records.push({
		createdAt: message.createdAt,
		kind: KINDS.MESSAGE,
		recordId: message.id,
		reference: message.ticketId,
		userId: message.realAuthorId ?? message.userId ?? message.authorId,
	});
	// staff can reply anonymously in any ticket
	const replies = await tx.anonymousReply.findMany({ where: { ticket: where } });
	replies.forEach(addMessage);
	const select = {
		authorId: true,
		createdAt: true,
		id: true,
		realAuthorId: true,
		ticketId: true,
	};
	const messages = await tx.archivedMessage.findMany({
		select,
		where: {
			realAuthorId: { not: null },
			ticket: where,
		},
	});
	messages.forEach(addMessage);
	// messages from before `realAuthorId` existed have their real author, who was only hidden when they were shown
	const older = await tx.archivedMessage.findMany({
		select,
		where: {
			author: { bot: false },
			authorId: { notIn: [...PLACEHOLDER_IDS] },
			external: false,
			realAuthorId: null,
			ticket: { AND: [where, staffHidden] },
		},
	});
	older.filter(message => message.authorId !== creators.get(message.ticketId)).forEach(addMessage);
	return records;
}

/** @returns {Promise<object[]>} */
async function findInPolls(tx, guildId) {
	const polls = await tx.poll.findMany({
		include: { votes: true },
		where: {
			anonymous: true,
			guildId,
		},
	});
	return polls.flatMap(poll => [
		{
			createdAt: poll.createdAt,
			kind: KINDS.POLL_CREATED,
			recordId: poll.id,
			reference: poll.messageId,
			userId: poll.createdById,
		},
		...poll.votes.map(vote => ({
			createdAt: vote.createdAt,
			kind: KINDS.POLL_VOTED,
			option: vote.option,
			recordId: poll.id,
			reference: poll.messageId,
			userId: vote.userId,
		})),
	]);
}

/**
 * Copy who the anonymous people in a server's tickets (and polls) are. Call this in the transaction that deletes them,
 * before they're deleted, so that nothing is deleted if it fails.
 * @param {import('@prisma/client').Prisma.TransactionClient} tx
 * @param {object} options
 * @param {string} options.guildId
 * @param {number} [options.categoryId] only this category's tickets
 * @param {string} options.deletedById who is deleting the data
 * @param {boolean} [options.polls] whether polls are deleted too
 */
async function keepIdentities(tx, {
	categoryId, deletedById, guildId, polls = false,
}) {
	const records = await findInTickets(tx, {
		guildId,
		...(categoryId && { categoryId }),
	});
	if (polls) records.push(...await findInPolls(tx, guildId));
	if (records.length === 0) return;

	// a backup can bring back data that was deleted before, so some may be there already
	const seen = new Set((await tx.identityRecord.findMany({
		select: { id: true },
		where: { guildId },
	})).map(record => record.id));
	const data = [];
	for (const record of records) {
		const id = [guildId, record.kind, record.recordId, record.userId, record.option].filter(part => part !== undefined).join(':');
		if (seen.has(id)) continue;
		seen.add(id);
		data.push({
			...record,
			deletedById,
			guildId,
			id,
		});
	}
	for (let i = 0; i < data.length; i += BATCH) {
		await tx.identityRecord.createMany({ data: data.slice(i, i + BATCH) });
	}
}

/** A server's records as JSON lines, for the owner's export. */
async function* exportIdentities(client, guildId) {
	let cursor;
	while (true) {
		const records = await client.prisma.identityRecord.findMany({
			orderBy: { id: 'asc' },
			take: BATCH,
			where: { guildId },
			...(cursor && {
				cursor: { id: cursor },
				skip: 1,
			}),
		});
		for (const {
			guildId: _, id: __, ...record
		} of records) yield JSON.stringify(record) + '\n';
		if (records.length < BATCH) return;
		cursor = records[records.length - 1].id;
	}
}

// deleting a big server's data takes longer than Prisma's default of 5 seconds
const TRANSACTION = Object.freeze({
	maxWait: 10_000,
	timeout: 5 * 60_000,
});

module.exports = {
	KINDS,
	TRANSACTION,
	exportIdentities,
	keepIdentities,
};
