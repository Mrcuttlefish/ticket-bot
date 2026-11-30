// Fixes from the second review (bot #33–#35, portal #18–#19): role limits for members who have left, thread
// tickets' staff-offline notices and archived threads, imports, the stale job and automations, the portal's live
// stream, statistics for dashboard roles, and staff who open their own tickets
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	embedText, makeCategoryChannel, makeGuild, makeInteraction, makeMember, makeMessage, makeRole, makeTextChannel, makeUser,
	runComponent,
} = require('../helpers/discord');
const { createTestAPI } = require('../helpers/api');
const { zip } = require('../helpers/zip');
const { decrypt } = require('../../src/lib/crypto');
const {
	buttonDenied, canDo, canUseButton,
} = require('../../src/lib/buttons');
const { getPortalEvents } = require('../../src/lib/tickets/portal');
const { runAutomations } = require('../../src/lib/automations');
const handleStaleTickets = require('../../src/lib/stale');
const MessageCreate = require('../../src/listeners/client/messageCreate');
const MoveSlashCommand = require('../../src/commands/slash/move');
const TranscriptSlashCommand = require('../../src/commands/slash/transcript');

const ctx = useTestClient();
let api;
const getAPI = async () => (api ??= await createTestAPI(ctx.client));
process.env.HTTP_EXTERNAL ??= 'https://tickets.example.com';

const DENIED = /aren't allowed to do this/;
const OFFLINE = /We're not online/;
const HOUR = 3600e3;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function openTicket(client, guild, category, member) {
	await client.keyv.clear(); // the creation rate limit
	await client.tickets.create({
		categoryId: category.id,
		interaction: makeInteraction({ member }),
	});
	await client.tickets.settle();
	return guild.created.at(-1);
}

const say = async (client, channel, member, content = 'hello') => {
	const message = makeMessage(channel, {
		author: member.user,
		content,
	});
	await runComponent(MessageCreate, client, message);
	await wait(50); // archiving doesn't block the listener
	return message;
};

/** Run /transcript, which uses its own methods (runComponent only gives it `client`), without rendering the template */
const runTranscript = (client, ...args) => TranscriptSlashCommand.prototype.run.call(Object.assign(Object.create(TranscriptSlashCommand.prototype), {
	client,
	fillTemplate: async () => ({
		fileName: 'ticket.html',
		transcript: '<html></html>',
	}),
}), ...args);

/** A slash command run from the user's DMs */
function fromDM(member) {
	const interaction = makeInteraction({
		member,
		type: 'command',
	});
	return Object.assign(interaction, {
		guild: null,
		guildId: null,
		member: null,
	});
}

test('role limits: a creator who has left still gets their transcript, unless an allow list keeps them out', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const muted = makeRole(guild, { name: 'muted' });
	const helper = makeRole(guild, { name: 'helper' });
	const { category } = await seedCategory(client, guild, { settings: { buttons: { transcript: { deny: [muted.id] } } } });
	const creator = makeMember(guild);
	const channel = await openTicket(client, guild, category, creator);
	guild.members.cache.delete(creator.id); // they left

	let interaction = fromDM(creator);
	await runTranscript(client, interaction, channel.id);
	let reply = interaction.responses.at(-1);
	assert.doesNotMatch(embedText(reply.data), DENIED, 'they don\'t have the denied role');
	assert.equal(reply.data.files?.length, 1, 'the transcript');

	// with an allow list, someone who isn't in the server doesn't have any of the roles
	await client.prisma.guild.update({
		data: { buttons: { transcript: { allow: [helper.id] } } },
		where: { id: guild.id },
	});
	interaction = fromDM(creator);
	await runTranscript(client, interaction, channel.id);
	reply = interaction.responses.at(-1);
	assert.match(embedText(reply.data), DENIED);

	assert.equal(canUseButton(null, { close: { deny: [muted.id] } }, 'close'), true);
	assert.equal(canUseButton(null, { close: { allow: [helper.id] } }, 'close'), false);
});

test('role limits: a member who can\'t be fetched isn\'t let through, and the bot\'s operators can do everything', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const muted = makeRole(guild, { name: 'muted' });
	await seedCategory(client, guild, {
		settings: {
			buttons: {
				claim: { deny: [muted.id] },
				close: { deny: [muted.id] },
			},
		},
	});
	const operator = makeMember(guild, { roles: [muted.id] });
	const interaction = makeInteraction({
		member: operator,
		type: 'command',
	});
	assert.equal(await buttonDenied(client, interaction, 'claim'), true, 'the role is denied');
	client.supers.push(operator.id);
	try {
		assert.equal(await buttonDenied(client, interaction, 'claim'), false, 'unless they run the bot');
	} finally {
		client.supers.splice(client.supers.indexOf(operator.id), 1);
	}

	// Discord being unavailable isn't the same as the user not being in the server
	const user = makeUser();
	const fetch = guild.members.fetch;
	guild.members.fetch = async () => {
		throw Object.assign(new Error('Service Unavailable'), { status: 503 });
	};
	try {
		await assert.rejects(canDo(client, guild, user.id, 'close'), /Service Unavailable/);
	} finally {
		guild.members.fetch = fetch;
	}
	assert.equal(await canDo(client, guild, user.id, 'close'), true, 'not in the server, so no roles');
});

test('thread tickets: staff who are online are found, so there\'s no "not online" notice', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const staffRole = makeRole(guild);
	const parent = makeTextChannel(guild, { name: 'support' });
	const { category } = await seedCategory(client, guild, {
		channelType: 'THREAD',
		staffRoles: [staffRole.id],
		threadParent: parent.id,
	});
	const creator = makeMember(guild);
	const staff = makeMember(guild, { roles: [staffRole.id] });
	// like Discord: the role mention added staff to the thread, but discord.js only caches thread members it gets
	// events about, so they're only found by fetching
	const create = parent.threads.create;
	parent.threads.create = async options => {
		const thread = await create(options);
		thread.members.fetch = async () => {
			for (const member of [creator, staff]) {
				thread.members.cache.set(member.id, {
					guildMember: member,
					id: member.id,
				});
			}
			return thread.members.cache;
		};
		return thread;
	};
	await client.keyv.clear();
	await client.tickets.create({
		categoryId: category.id,
		interaction: makeInteraction({ member: creator }),
	});
	await client.tickets.settle();
	const thread = parent.threads.created.at(-1);
	const notices = () => thread.sent.filter(payload => OFFLINE.test(embedText(payload))).length;
	assert.equal(notices(), 0, 'not when the ticket is opened');
	await say(client, thread, creator);
	assert.equal(notices(), 0, 'or when the creator writes');

	staff.presence.status = 'offline';
	await say(client, thread, creator, 'anyone there?');
	assert.equal(notices(), 1, 'but there is when staff are offline');
});

test('a staff member\'s own ticket has no first response until another staff member replies', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const staffRole = makeRole(guild);
	const { category } = await seedCategory(client, guild, { staffRoles: [staffRole.id] });
	const staff = makeMember(guild, { roles: [staffRole.id] });
	const colleague = makeMember(guild, { roles: [staffRole.id] });
	const channel = await openTicket(client, guild, category, staff);
	await say(client, channel, staff, 'my own problem');
	let ticket = await client.prisma.ticket.findUnique({ where: { id: channel.id } });
	assert.equal(ticket.firstResponseAt, null);
	await say(client, channel, colleague, 'I can help');
	ticket = await client.prisma.ticket.findUnique({ where: { id: channel.id } });
	assert.ok(ticket.firstResponseAt);
});

test('/move: a claimed ticket follows the new category\'s "hide claimed tickets" setting', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const staffRole = makeRole(guild);
	const discordCategory = makeCategoryChannel(guild);
	const seed = {
		claiming: true,
		discordCategory,
		staffRoles: [staffRole.id],
	};
	const { category: hidden } = await seedCategory(client, guild, {
		...seed,
		claimHide: true,
		name: 'Hidden',
	});
	const { category: shown } = await seedCategory(client, guild, {
		...seed,
		claimHide: false,
		name: 'Shown',
	});
	const creator = makeMember(guild);
	const staff = makeMember(guild, { roles: [staffRole.id] });
	const channel = await openTicket(client, guild, hidden, creator);
	await client.tickets.claim(makeInteraction({
		channel,
		member: staff,
	}));
	assert.ok(channel.permissionOverwrites.cache.get(staffRole.id)?.deny.has('ViewChannel'), 'hidden from other staff');

	const interaction = makeInteraction({
		channel,
		member: staff,
		options: { category: shown.id },
		type: 'command',
	});
	await runComponent(MoveSlashCommand, client, interaction);
	// the fake channel's edit() replaces its overwrites with the ones sent
	const overwrites = channel.permissionOverwrites;
	assert.ok(Array.isArray(overwrites), 'the channel was edited although the staff roles, name and Discord category are the same');
	const staffOverwrite = overwrites.find(overwrite => overwrite.id === staffRole.id);
	assert.ok(staffOverwrite.allow?.includes('ViewChannel'), 'staff can see it again');
});

test('portal: replies reach thread tickets that Discord has archived', async () => {
	const { client } = ctx;
	const { as } = await getAPI();
	const guild = makeGuild(client);
	const staffRole = makeRole(guild);
	const parent = makeTextChannel(guild, { name: 'support' });
	const { category } = await seedCategory(client, guild, {
		channelType: 'THREAD',
		staffRoles: [staffRole.id],
		threadParent: parent.id,
	});
	const creator = makeMember(guild);
	await client.keyv.clear();
	await client.tickets.create({
		categoryId: category.id,
		interaction: makeInteraction({ member: creator }),
	});
	await client.tickets.settle();
	const thread = parent.threads.created.at(-1);
	// archived threads aren't cached, but can be fetched
	guild.channels.cache.delete(thread.id);
	client.channels.cache.delete(thread.id);
	const fetch = client.channels.fetch;
	client.channels.fetch = async id => (id === thread.id ? thread : fetch(id));
	try {
		const res = await as(creator.id)('POST', `/api/guilds/${guild.id}/tickets/${thread.id}/messages`, { content: 'Still need help' });
		assert.equal(res.status, 201, res.text);
		assert.match(embedText(thread.sent.at(-1)), /Still need help/);
	} finally {
		client.channels.fetch = fetch;
	}
});

test('the stale job and automations leave alone a ticket whose channel is in another server', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const other = makeGuild(client);
	const { category } = await seedCategory(client, guild, {
		automations: [{
			action: 'TAG',
			after: HOUR,
			tag: 'nudge',
			waitingOn: 'CREATOR',
		}],
		staleAfter: HOUR,
	});
	await client.prisma.tag.create({
		data: {
			content: 'Still there?',
			guildId: guild.id,
			name: 'nudge',
		},
	});
	// e.g. a row imported before imports checked channels: its ID is a channel in another server
	const foreign = makeTextChannel(other);
	const creator = makeUser();
	const ago = new Date(Date.now() - 3 * HOUR);
	const row = {
		category: { connect: { id: category.id } },
		createdAt: ago,
		createdBy: {
			connectOrCreate: {
				create: { id: creator.id },
				where: { id: creator.id },
			},
		},
		guild: { connect: { id: guild.id } },
		lastMessageAt: ago,
		number: 1,
		openingMessageId: foreign.id,
		waitingOn: 'CREATOR',
	};
	await client.prisma.ticket.create({
		data: {
			...row,
			id: foreign.id,
		},
	});

	const result = await runAutomations(client);
	assert.equal(result.tagged, 0);
	await handleStaleTickets(client, 15 * 60e3);
	assert.deepEqual(foreign.sent, [], 'nothing was posted in the other server\'s channel');
	assert.equal(foreign.deleted, false);
	const ticket = await client.prisma.ticket.findUnique({ where: { id: foreign.id } });
	assert.equal(ticket.open, false, 'the ticket\'s own channel is gone, so it\'s closed');
});

test('the stale job: a stale thread ticket still closes on time after Discord archived its thread', async () => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const parent = makeTextChannel(guild, { name: 'support' });
	const { category } = await seedCategory(client, guild, {
		channelType: 'THREAD',
		staleAfter: HOUR,
		threadParent: parent.id,
	});
	const creator = makeMember(guild);
	await client.keyv.clear();
	await client.tickets.create({
		categoryId: category.id,
		interaction: makeInteraction({ member: creator }),
	});
	await client.tickets.settle();
	const thread = parent.threads.created.at(-1);
	// marked stale a while ago, and due to close now
	client.tickets.$stale.set(thread.id, {
		closeAt: Date.now() - 60e3,
		closedBy: null,
		messages: 0,
		reason: 'inactivity',
		staleSince: Date.now() - 2 * HOUR,
	});
	// meanwhile Discord archived the thread: it isn't cached, but can be fetched
	guild.channels.cache.delete(thread.id);
	client.channels.cache.delete(thread.id);
	const fetch = client.channels.fetch;
	client.channels.fetch = async id => (id === thread.id ? thread : fetch(id));
	try {
		await handleStaleTickets(client, 15 * 60e3);
	} finally {
		client.channels.fetch = fetch;
	}
	const ticket = await client.prisma.ticket.findUnique({ where: { id: thread.id } });
	assert.equal(ticket.open, false);
	assert.equal(decrypt(ticket.closedReason), 'inactivity');
});

test('admin API: dashboard roles don\'t get statistics', async () => {
	const { client } = ctx;
	const { as } = await getAPI();
	const guild = makeGuild(client);
	const dashboardRole = makeRole(guild, { name: 'dashboard' });
	await seedCategory(client, guild, { settings: { dashboardRoles: [dashboardRole.id] } });
	const editor = makeMember(guild, { roles: [dashboardRole.id] });
	const admin = makeMember(guild, { admin: true });

	let res = await as(editor.id)('GET', `/api/admin/guilds/${guild.id}`);
	assert.equal(res.status, 200, res.text);
	assert.equal(res.body.viaDashboardRole, true);
	assert.deepEqual(Object.keys(res.body.stats).sort(), ['categories', 'tags']);
	assert.deepEqual(Object.keys(res.body.stats.categories[0]).sort(), ['id', 'name']);
	res = await as(editor.id)('GET', `/api/admin/guilds/${guild.id}/categories`);
	assert.equal(res.status, 200, res.text);
	assert.equal(res.body[0].stats, undefined);

	res = await as(admin.id)('GET', `/api/admin/guilds/${guild.id}`);
	assert.ok(res.body.stats.avgResponseTime, 'admins still do');
	assert.equal(res.body.stats.categories[0].tickets, 0);
	res = await as(admin.id)('GET', `/api/admin/guilds/${guild.id}/categories`);
	assert.ok(res.body[0].stats.avgResponseTime);
});

async function importFile(guild, owner, buffer) {
	const { app } = await getAPI();
	const boundary = '----tickets' + Date.now();
	const res = await app.inject({
		headers: {
			'authorization': `Bearer ${app.jwt.sign({
				createdAt: Date.now(),
				expiresAt: Date.now() + 60e3,
				id: owner.id,
				scopes: ['applications.commands.permissions.update'],
			})}`,
			'content-type': `multipart/form-data; boundary=${boundary}`,
		},
		method: 'POST',
		payload: Buffer.concat([
			Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="export.zip"\r\nContent-Type: application/zip\r\n\r\n`),
			buffer,
			Buffer.from(`\r\n--${boundary}--\r\n`),
		]),
		url: `/api/admin/guilds/${guild.id}/import`,
	});
	return res.body;
}

const ticketLine = (id, number, extra = {}) => JSON.stringify({
	categoryId: 1,
	createdAt: new Date().toISOString(),
	createdById: '200000000000000001',
	id,
	number,
	open: false,
	openingMessageId: '300000000000000001',
	...extra,
});

async function importSetup() {
	const { client } = ctx;
	const owner = makeUser();
	const guild = makeGuild(client, { ownerId: owner.id });
	makeMember(guild, { user: owner });
	const discordCategory = makeCategoryChannel(guild);
	const settings = (extra = {}) => JSON.stringify({
		categories: [{
			description: 'Imported',
			discordCategory: discordCategory.id,
			emoji: '🎫',
			id: 1,
			name: 'Imported',
			openingMessage: 'Hello',
			staffRoles: [],
		}],
		tags: [],
		...extra,
	});
	return {
		client,
		guild,
		owner,
		settings,
	};
}

test('import: role limits with another server\'s roles are dropped', async () => {
	const {
		client, guild, owner, settings,
	} = await importSetup();
	const local = makeRole(guild, { name: 'members' });
	const foreignRole = '400000000000000099';
	const body = await importFile(guild, owner, zip({
		'settings.json': settings({
			buttons: {
				claim: {
					allow: [foreignRole],
					label: 'Take it',
				},
				close: { deny: [foreignRole] },
				create: { allow: [foreignRole, local.id] },
			},
		}),
		'tickets.jsonl': '',
	}));
	assert.match(body, /All data has been imported/, body);
	assert.match(body, /Removed 3 roles that aren&#39;t in this server/);
	const { buttons } = await client.prisma.guild.findUnique({ where: { id: guild.id } });
	assert.deepEqual(buttons, {
		claim: { label: 'Take it' },
		create: { allow: [local.id] },
	});
});

test('import: open thread tickets stay open when Discord has archived their threads', async () => {
	const {
		client, guild, owner, settings,
	} = await importSetup();
	// an archived thread in this server: not cached, but it can be fetched
	const archived = makeTextChannel(guild, { name: 'ticket-1' });
	guild.channels.cache.delete(archived.id);
	client.channels.cache.delete(archived.id);
	const fetch = client.channels.fetch;
	client.channels.fetch = async id => (id === archived.id ? archived : fetch(id));
	try {
		const body = await importFile(guild, owner, zip({
			'settings.json': settings(),
			'tickets.jsonl': [
				ticketLine(archived.id, 1, { open: true }),
				ticketLine('400000000000000002', 2, { open: true }), // its channel is gone
			].join('\n'),
		}));
		assert.match(body, /All data has been imported/, body);
		assert.match(body, /Closed 1 open tickets/);
	} finally {
		client.channels.fetch = fetch;
	}
	assert.equal((await client.prisma.ticket.findUnique({ where: { id: archived.id } })).open, true);
	assert.equal((await client.prisma.ticket.findUnique({ where: { id: '400000000000000002' } })).open, false);
});

test('import: ticket numbers and tags aren\'t taken from before the import', async () => {
	const {
		client, guild, owner, settings,
	} = await importSetup();
	client.tickets.$numbers[guild.id] = 10;
	await client.keyv.set(`cache/guild-tags:${guild.id}`, [{ name: 'old' }]);
	const body = await importFile(guild, owner, zip({
		'settings.json': settings({
			tags: [{
				content: 'Hi',
				name: 'new',
			}],
		}),
		'tickets.jsonl': ticketLine('400000000000000501', 500),
	}));
	assert.match(body, /All data has been imported/, body);
	assert.equal(await client.tickets.getNextNumber(guild.id), 501, 'not 11, which would clash with no ticket but continue the old count');
	assert.equal(await client.keyv.get(`cache/guild-tags:${guild.id}`), undefined);
});

test('import: a bad line doesn\'t leave a promise rejection unhandled', async () => {
	const {
		guild, owner, settings,
	} = await importSetup();
	const unhandled = [];
	const onUnhandled = error => unhandled.push(error);
	process.on('unhandledRejection', onUnhandled);
	try {
		const lines = ['{"id": "not a snowflake"}'];
		for (let i = 1; i <= 5000; i++) lines.push(ticketLine(String(400000000000001000n + BigInt(i)), i));
		const body = await importFile(guild, owner, zip({
			'settings.json': settings(),
			'tickets.jsonl': lines.join('\n'),
		}));
		assert.match(body, /tickets\.jsonl line 1/);
		assert.match(body, /Nothing was changed/);
		await wait(50);
		assert.deepEqual(unhandled, []);
	} finally {
		process.off('unhandledRejection', onUnhandled);
	}
});

test('import: if something fails after the data was replaced, the owner isn\'t told nothing changed', async () => {
	const {
		client, guild, owner, settings,
	} = await importSetup();
	const set = client.keyv.set.bind(client.keyv);
	client.keyv.set = async (key, ...args) => {
		if (key.startsWith('cache/guild-staff:')) throw new Error('cache unavailable');
		return set(key, ...args);
	};
	let body;
	try {
		body = await importFile(guild, owner, zip({
			'settings.json': settings(),
			'tickets.jsonl': ticketLine('400000000000000601', 1),
		}));
	} finally {
		client.keyv.set = set;
	}
	assert.match(body, /cache unavailable/);
	assert.match(body, /has been imported, but/);
	assert.doesNotMatch(body, /Nothing was changed/);
	assert.ok(await client.prisma.ticket.findUnique({ where: { id: '400000000000000601' } }));
});

test('portal live stream: a closed ticket doesn\'t end the stream on another ticket, nor does leaving early leak one', async () => {
	const { client } = ctx;
	const stream = await createTestAPI(client);
	const guild = makeGuild(client);
	const { category } = await seedCategory(client, guild, { memberLimit: 10 });
	const creator = makeMember(guild);
	const open = await openTicket(client, guild, category, creator);
	const closed = await openTicket(client, guild, category, creator);
	await client.tickets.finallyClose(closed.id, { reason: 'done' });

	const address = await stream.app.listen({
		host: '127.0.0.1',
		port: 0,
	});
	const token = stream.app.jwt.sign({
		createdAt: Date.now(),
		expiresAt: Date.now() + 60e3,
		id: creator.id,
	});
	const url = id => `${address}/api/guilds/${guild.id}/tickets/${id}/events`;
	const read = async (response, pattern) => {
		const reader = response.body.getReader();
		let text = '';
		while (!pattern.test(text)) {
			const { value, done } = await reader.read(); // eslint-disable-line object-curly-newline
			if (done) break;
			text += Buffer.from(value).toString();
		}
		return {
			reader,
			text,
		};
	};
	try {
		const live = await fetch(url(open.id), { headers: { authorization: `Bearer ${token}` } });
		const first = await read(live, /event: ready/);
		const ended = await fetch(url(closed.id), { headers: { authorization: `Bearer ${token}` } });
		assert.match((await read(ended, /never/)).text, /event: ticket-closed/);
		assert.equal(client.portalStreams.size, 1, 'the stream on the open ticket is still live');
		await first.reader.cancel();
		await wait(50);
		assert.equal(client.portalStreams.size, 0);

		// the browser leaves while the ticket is being looked up
		const events = getPortalEvents(client);
		const listeners = events.listenerCount('message');
		let release;
		const lookup = new Promise(resolve => (release = resolve));
		const fetchMember = guild.members.fetch;
		guild.members.cache.delete(creator.id);
		guild.members.fetch = async id => {
			await lookup;
			return id === creator.id ? creator : fetchMember(id);
		};
		const controller = new AbortController();
		const leaving = fetch(url(open.id), {
			headers: { authorization: `Bearer ${token}` },
			signal: controller.signal,
		}).catch(() => null);
		await wait(100);
		controller.abort();
		await leaving;
		await wait(50);
		release();
		await wait(100);
		guild.members.fetch = fetchMember;
		guild.members.cache.set(creator.id, creator);
		assert.equal(client.portalStreams.size, 0, 'no stream was left behind');
		assert.equal(events.listenerCount('message'), listeners);
	} finally {
		await stream.app.close();
	}
});
