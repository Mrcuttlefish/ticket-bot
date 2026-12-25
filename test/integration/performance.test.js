/** Averages worked out by the database, cached settings, and queries that only load what they need. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const Keyv = require('keyv');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	makeGuild, makeInteraction, makeMember, makeMessage, makeTextChannel, makeUser,
} = require('../helpers/discord');
const {
	getAverages, getGroupedAverages,
} = require('../../src/lib/averages');
const { getGuildReports } = require('../../src/lib/stats');
const { getGuildSettings } = require('../../src/lib/guild-settings');
const { runAutomations } = require('../../src/lib/automations');
const { encrypt } = require('../../src/lib/crypto');
const sync = require('../../src/lib/sync');

const ctx = useTestClient();
const MINUTE = 60_000;
let id = 500000000000000000n;
let number = 0;

async function addTicket(client, category, {
	createdById = '400000000000000000', rating, response, resolution, ...data
}) {
	const createdAt = new Date('2026-01-01T00:00:00.250Z');
	const after = ms => (ms === undefined ? null : new Date(createdAt.getTime() + ms));
	return await client.prisma.ticket.create({
		data: {
			category: { connect: { id: category.id } },
			closedAt: after(resolution),
			createdAt,
			createdBy: {
				connectOrCreate: {
					create: { id: createdById },
					where: { id: createdById },
				},
			},
			firstResponseAt: after(response),
			guild: { connect: { id: category.guildId } },
			id: String(++id),
			number: ++number,
			open: resolution === undefined,
			openingMessageId: '1',
			...(rating && {
				feedback: {
					create: {
						guild: { connect: { id: category.guildId } },
						rating,
					},
				},
			}),
			...data,
		},
	});
}

test('the database averages closed tickets, by category and server', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const { category } = await seedCategory(client, guild);
	const { category: other } = await seedCategory(client, guild, { name: 'Other' });
	const { category: empty } = await seedCategory(client, guild, { name: 'Empty' });
	await addTicket(client, category, {
		rating: 5,
		resolution: 60 * MINUTE,
		response: 1500,
	});
	await addTicket(client, category, {
		rating: 2,
		resolution: 30 * MINUTE,
		response: 2500,
	});
	await addTicket(client, category, {
		resolution: 30 * MINUTE,
		response: 2000,
	});
	// not counted: still open, or nobody responded (its rating only counts with rateAll)
	await addTicket(client, category, { response: 999 * MINUTE });
	await addTicket(client, category, {
		rating: 1,
		resolution: 999 * MINUTE,
	});
	await addTicket(client, other, {
		resolution: 10 * MINUTE,
		response: 10_000,
	});

	const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not ${expected}`);
	const averages = await getAverages(client.prisma, { categoryId: category.id });
	near(averages.avgResponseTime, 2000);
	near(averages.avgResolutionTime, 40 * MINUTE);
	near(averages.avgRating, 3.5);
	near((await getAverages(client.prisma, { categoryId: category.id }, { rateAll: true })).avgRating, 8 / 3);

	const byCategory = await getGroupedAverages(client.prisma, 'categoryId', { guildId: guild.id });
	assert.deepEqual([...byCategory.keys()].sort((a, b) => a - b), [category.id, other.id]);
	near(byCategory.get(other.id).avgResponseTime, 10_000);
	assert.equal(byCategory.get(other.id).avgRating, 0);
	near((await getAverages(client.prisma, { guildId: guild.id })).avgResponseTime, 4000);

	// the same as before when there's nothing to average
	assert.deepEqual(await getAverages(client.prisma, { categoryId: empty.id }), {
		avgRating: 0,
		avgResolutionTime: 1,
		avgResponseTime: 1,
	});

	const {
		reports, total,
	} = await getGuildReports(client, 7);
	assert.ok(total >= 1);
	const report = reports.find(r => r.categories === 3);
	assert.equal(report.tickets, 6);
	assert.equal(report.messages, 7);
	assert.equal(report.avg_response_time, 0.07);
	assert.equal(report.avg_resolution_time, 32.5);
});

test('cached settings change as soon as they\'re saved', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	await seedCategory(client, guild, { settings: { primaryColour: 'Red' } });
	const first = await getGuildSettings(client, guild.id);
	assert.equal(first.primaryColour, 'Red');
	assert.equal(await getGuildSettings(client, guild.id), first, 'read from the cache');
	await client.prisma.guild.update({
		data: { primaryColour: 'Blue' },
		where: { id: guild.id },
	});
	assert.equal((await getGuildSettings(client, guild.id)).primaryColour, 'Blue');
	// as the dashboard's reset does
	await client.prisma.$transaction([
		client.prisma.guild.delete({ where: { id: guild.id } }),
		client.prisma.guild.create({ data: { id: guild.id } }),
	]);
	assert.equal((await getGuildSettings(client, guild.id)).primaryColour, '#009999');

	// a change while the settings are being read isn't hidden by the older value
	await client.prisma.guild.update({
		data: { primaryColour: 'Red' },
		where: { id: guild.id },
	});
	const slow = {
		prisma: {
			guild: {
				findUnique: async args => {
					const settings = await client.prisma.guild.findUnique(args);
					await client.prisma.guild.update({
						data: { primaryColour: 'Green' },
						where: { id: guild.id },
					});
					return settings;
				},
			},
		},
	};
	await getGuildSettings(slow, guild.id);
	assert.equal((await getGuildSettings(client, guild.id)).primaryColour, 'Green');
	assert.equal(await getGuildSettings(client, '1'), null);
});

test('automations still run for tickets without messages, and only when they\'re due', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const { category } = await seedCategory(client, guild, {
		automations: [{
			action: 'CLOSE',
			after: 60 * MINUTE,
			waitingOn: 'STAFF',
		}],
	});
	const now = Date.now();
	const add = async data => {
		const ticket = await addTicket(client, category, {
			createdAt: new Date(now - (120 * MINUTE)),
			waitingOn: 'STAFF',
			...data,
		});
		makeTextChannel(guild, { id: ticket.id });
		return ticket.id;
	};
	const quiet = await add({});
	const old = await add({ lastMessageAt: new Date(now - (60 * MINUTE)) });
	const recent = await add({ lastMessageAt: new Date(now - (59 * MINUTE)) });
	assert.equal((await runAutomations(client, now)).closed, 2);
	const tickets = new Map((await client.prisma.ticket.findMany({ where: { categoryId: category.id } })).map(t => [t.id, t.open]));
	assert.equal(tickets.get(quiet), false);
	assert.equal(tickets.get(old), false);
	assert.equal(tickets.get(recent), true);
});

test('starting up loads ticket numbers and counts the closed tickets', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const { category } = await seedCategory(client, guild);
	const ticket = await addTicket(client, category, {});
	const unused = makeGuild(client);
	await client.prisma.guild.create({ data: { id: unused.id } });
	guild.available = true;
	client.log.entries.length = 0;
	await sync(client);
	assert.equal(client.tickets.$numbers[guild.id], ticket.number);
	assert.equal(client.tickets.$numbers[unused.id], 0);
	assert.equal((await client.prisma.ticket.findUnique({ where: { id: ticket.id } })).open, false, 'its channel is gone');
	assert.ok(client.log.entries.some(([, message]) => /^Closed [1-9]\d* deleted tickets$/.test(message)));
});

test('the ticket autocomplete only prepares what it shows', async () => {
	const { client } = ctx;
	const TicketCompleter = require('../../src/autocomplete/ticket');
	const guild = makeGuild(client);
	const { category } = await seedCategory(client, guild);
	const member = makeMember(guild);
	for (let i = 0; i < 30; i++) {
		await addTicket(client, category, {
			createdById: member.id,
			resolution: MINUTE,
			topic: encrypt(`topic ${i}`),
		});
	}
	const completer = {
		cache: new Keyv(),
		client: {
			...client,
			commands: { commands: { slash: new Map([['transcript', { shouldAllowAccess: () => true }]]) } },
		},
	};
	const getOptions = (value, options) => TicketCompleter.prototype.getOptions.call(completer, value, options);
	const options = {
		interaction: makeInteraction({ member }),
		open: false,
		userId: member.id,
	};
	assert.equal((await getOptions('', options)).length, 25);
	const found = await getOptions('topic 29', options);
	assert.equal(found.length, 1, 'a search still covers every ticket');
});

test('the audit log isn\'t fetched for the bot\'s own deleted messages', async () => {
	const { client } = ctx;
	const MessageDelete = require('../../src/listeners/client/messageDelete');
	const guild = makeGuild(client);
	const { category } = await seedCategory(client, guild);
	const creator = makeMember(guild);
	await client.tickets.create({
		categoryId: category.id,
		interaction: makeInteraction({ member: creator }),
	});
	await client.tickets.settle();
	const [channel] = guild.created;
	let fetches = 0;
	guild.fetchAuditLogs = async () => {
		fetches++;
		return { entries: { first: () => null } };
	};
	const remove = message => MessageDelete.prototype.run.call({ client }, message);
	const own = channel.messages.cache.first();
	await remove(own);
	assert.equal(fetches, 0);
	assert.equal((await client.prisma.archivedMessage.findUnique({ where: { id: own.id } })).deleted, true);
	await remove(makeMessage(channel, {
		author: makeUser(),
		content: 'hi',
	}));
	assert.equal(fetches, 1);
});
