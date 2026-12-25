/**
 * Regression tests for the security audit of 2026-12-25: staff who are anonymous in a ticket stay anonymous whatever
 * happens to its category, who they are can always be traced by the operator, and access ends when it should.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Collection } = require('discord.js');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	embedText, makeGuild, makeInteraction, makeMember, makeMessage, makeRole, makeUser, runComponent,
} = require('../helpers/discord');
const { createTestAPI } = require('../helpers/api');
const { zip } = require('../helpers/zip');
const { pools } = require('../../src/lib/threads');
const { isStaff } = require('../../src/lib/users');
const AddCommand = require('../../src/commands/slash/add');
const AnonymousCommand = require('../../src/commands/slash/anonymous');
const CloseButton = require('../../src/buttons/close');
const MessageCreate = require('../../src/listeners/client/messageCreate');
const MoveCommand = require('../../src/commands/slash/move');
const RemoveCommand = require('../../src/commands/slash/remove');
const TagCommand = require('../../src/commands/slash/tag');
const TicketCompleter = require('../../src/autocomplete/ticket');
const TranscriptCommand = require('../../src/commands/slash/transcript');
const TransferCommand = require('../../src/commands/slash/transfer');

const ctx = useTestClient();
process.env.HTTP_EXTERNAL ??= 'https://tickets.example.com';
let api;

/** Retry until `fn` returns something truthy (for work the bot does in the background) */
async function eventually(fn, timeout = 5000) {
	const until = Date.now() + timeout;
	for (;;) {
		const result = await fn();
		if (result || Date.now() > until) return result;
		await new Promise(resolve => setTimeout(resolve, 25));
	}
}

/** Text that includes builders' data, without following cyclic references */
const dump = value => {
	const seen = new WeakSet();
	return JSON.stringify(value, (key, v) => {
		if (typeof v === 'bigint') return String(v);
		if (typeof v === 'object' && v !== null) {
			if (seen.has(v)) return undefined;
			seen.add(v);
		}
		return ['client', 'guild', 'member', 'user'].includes(key) ? undefined : v;
	}) ?? '';
};

/** A server with an anonymous category, a member (casey) and a staff member (alex) */
async function setup({
	settings, ...seed
} = {}) {
	const { client } = ctx;
	api ??= await createTestAPI(client);
	await client.keyv.clear();
	const guild = makeGuild(client);
	const staffRole = makeRole(guild);
	const { category } = await seedCategory(client, guild, {
		anonymous: true,
		memberLimit: 10,
		settings,
		staffRoles: [staffRole.id],
		...seed,
	});
	const creator = makeMember(guild, { user: makeUser({ username: 'casey' }) });
	const staff = makeMember(guild, {
		roles: [staffRole.id],
		user: makeUser({ username: 'alex' }),
	});
	const admin = makeMember(guild, { admin: true });
	const open = async (options = {}) => {
		await client.keyv.clear(); // the creation rate limit
		await client.tickets.create({
			categoryId: category.id,
			interaction: makeInteraction({ member: options.member ?? creator }),
			...options,
		});
		await client.tickets.settle();
		return guild.created.at(-1);
	};
	const say = async (channel, member, content) => {
		const message = makeMessage(channel, {
			author: member.user,
			content,
		});
		await runComponent(MessageCreate, client, message);
		return message;
	};
	const command = async (Command, channel, options, member = staff) => {
		const interaction = makeInteraction({
			channel,
			member,
			options,
			type: 'command',
		});
		interaction.options.getAttachment = () => null;
		await runComponent(Command, client, interaction);
		return interaction;
	};
	const row = channel => client.prisma.ticket.findUnique({
		include: {
			anonymousReplies: true,
			archivedMessages: true,
		},
		where: { id: channel.id },
	});
	return {
		admin,
		adminURL: `/api/admin/guilds/${guild.id}`,
		category,
		client,
		command,
		creator,
		guild,
		open,
		row,
		say,
		staff,
		staffRole,
		url: `/api/guilds/${guild.id}/tickets`,
	};
}

/** Records the reasons the bot gives Discord, which staff can read in the audit log */
function recordReasons(channel) {
	const reasons = [];
	const { permissionOverwrites } = channel;
	for (const method of ['edit', 'delete', 'create']) {
		const original = permissionOverwrites[method];
		if (!original) continue;
		permissionOverwrites[method] = async (...args) => {
			reasons.push(...args.map(arg => (typeof arg === 'string' ? arg : arg?.reason)).filter(reason => /[a-z]/i.test(reason ?? '')));
			return await original.apply(permissionOverwrites, args);
		};
	}
	const { edit } = channel;
	if (edit) {
		channel.edit = async options => {
			if (options.reason) reasons.push(options.reason);
			return await edit.call(channel, options);
		};
	}
	return reasons;
}

/** Everything the portal, the admin API, transcripts and webhooks say about a ticket */
async function everythingVisible(t, channel) {
	const { client } = t;
	const { buildPayload } = require('../../src/lib/tickets/webhook-events');
	const { readFileSync } = require('node:fs');
	const transcript = Object.create(TranscriptCommand.prototype);
	transcript.client = client;
	transcript.template = readFileSync('src/user/templates/transcript.md.mustache', 'utf8');
	client.config.templates = { transcript: 'transcript.md' };
	const interaction = makeInteraction({
		channel,
		member: t.staff,
	});
	await transcript.run(interaction, channel.id);
	const ticket = await client.prisma.ticket.findUnique({
		include: { category: true },
		where: { id: channel.id },
	});
	const texts = [
		interaction.responses.at(-1).data.files[0].attachment.toString(),
		JSON.stringify(buildPayload('ticket.closed', ticket)),
	];
	for (const member of [t.creator, t.staff, t.admin]) {
		for (const path of ['', `/${channel.id}`, `/${channel.id}/messages`]) {
			texts.push((await api.as(member.id)('GET', t.url + path)).text);
		}
	}
	for (const path of ['/tickets', `/tickets/${channel.id}`, '/statistics?days=7']) {
		const res = await api.as(t.admin.id)('GET', t.adminURL + path);
		assert.equal(res.status, 200);
		texts.push(res.text);
	}
	return texts;
}

function assertHidden(texts, member) {
	for (const text of texts) {
		assert.ok(text, 'something was checked');
		assert.ok(!text.includes(member.id), `their ID is in: ${text.slice(0, 400)}`);
		assert.ok(!text.includes(member.user.username), `their name is in: ${text.slice(0, 400)}`);
	}
}

/** A ticket a staff member claimed and answered, including a message from before authors were hidden in the archive */
async function answeredTicket(t) {
	const channel = await t.open();
	await t.client.tickets.claim(makeInteraction({
		channel,
		member: t.staff,
	}));
	await t.say(channel, t.staff, 'an answer');
	await eventually(async () => (await t.row(channel)).archivedMessages.some(m => m.realAuthorId));
	const old = makeMessage(channel, {
		author: t.staff.user,
		content: 'an old answer',
	});
	assert.ok(await t.client.tickets.archiver.saveMessage(channel.id, old));
	return channel;
}

test('staff stay anonymous after the category stops being anonymous', async () => {
	const t = await setup();
	const channel = await answeredTicket(t);
	const res = await api.as(t.admin.id)('PATCH', `${t.adminURL}/categories/${t.category.id}`, { anonymous: false });
	assert.equal(res.status, 200, res.text);
	await t.client.tickets.finallyClose(channel.id, { closedBy: t.staff.id });
	const row = await t.row(channel);
	assert.equal(row.claimedById, t.staff.id, 'the database still says who it was');
	assert.equal(row.closedById, t.staff.id);
	assertHidden(await everythingVisible(t, channel), t.staff);

	// tickets opened from now on aren't anonymous
	assert.equal((await t.row(await t.open())).anonymousStaff, false);
});

test('staff stay anonymous in open tickets if a category was only anonymous for a while', async () => {
	const t = await setup({ anonymous: false });
	const channel = await t.open();
	const other = await t.open();
	await t.client.tickets.finallyClose(other.id, {});
	const patch = body => api.as(t.admin.id)('PATCH', `${t.adminURL}/categories/${t.category.id}`, body);
	assert.equal((await t.row(channel)).anonymousStaff, false);
	await patch({ anonymous: true });
	assert.equal((await t.row(channel)).anonymousStaff, true);
	assert.equal((await t.row(other)).anonymousStaff, false, 'it closed before the category was anonymous');
	await patch({ anonymous: false });
	assert.equal((await t.row(channel)).anonymousStaff, true);
});

test('staff stay anonymous when a ticket is moved', async () => {
	const t = await setup();
	const channel = await answeredTicket(t);
	const { category: target } = await seedCategory(t.client, t.guild, {
		channelName: 'moved-{num}',
		name: 'Other',
		staffRoles: [t.staffRole.id],
	});
	const reasons = recordReasons(channel);
	const moved = await t.command(MoveCommand, channel, { category: target.id });
	assert.match(embedText(moved.responses.at(-1).data), /Staff/);
	assert.ok(reasons.some(reason => /Moved by staff/.test(reason)), reasons.join());
	assert.equal((await t.row(channel)).categoryId, target.id);
	assertHidden(await everythingVisible(t, channel), t.staff);
	assert.ok(t.client.log.entries.some(e => /alex.* moved ticket/.test(e.join(' '))), 'the bot\'s log says who moved it');
});

test('commands, buttons and audit log reasons in anonymous tickets don\'t name staff', async () => {
	const t = await setup();
	const channel = await t.open();
	const reasons = recordReasons(channel);
	const friend = makeMember(t.guild);
	const before = channel.sent.length;
	await t.command(AddCommand, channel, { member: friend });
	await t.command(RemoveCommand, channel, { member: friend });
	const shown = channel.sent.slice(before);
	assert.equal(shown.length, 2);
	for (const message of shown) assert.match(embedText(message), /Staff/);

	const interaction = () => makeInteraction({
		channel,
		member: t.staff,
	});
	await t.client.tickets.claim(interaction());
	await t.client.tickets.release(interaction());

	const rejected = interaction();
	await runComponent(CloseButton, t.client, {
		accepted: false,
		expect: 'staff',
	}, rejected);
	assert.match(embedText(rejected.responses.at(-1).data), /Staff rejected/);

	const transferred = await t.command(TransferCommand, channel, { member: friend });
	assert.match(embedText(transferred.responses.at(-1).data), /Staff has transferred/);

	assert.ok(reasons.length >= 4, reasons.join());
	assertHidden([dump(shown), dump(rejected.responses), dump(transferred.responses), ...reasons], t.staff);

	// in other tickets they're named as before
	const named = await setup({ anonymous: false });
	const normal = await named.open();
	await named.command(AddCommand, normal, { member: makeMember(named.guild) });
	assert.ok(embedText(normal.sent.at(-1)).includes(named.staff.id));
});

test('tags don\'t name staff in anonymous tickets', async () => {
	const t = await setup({ settings: { autoTag: 'all' } });
	const tag = await t.client.prisma.tag.create({
		data: {
			content: 'By {author} for {user} {user.name}',
			guild: { connect: { id: t.guild.id } },
			matchType: 'REGEX',
			name: 'refund',
			regex: 'refund',
		},
	});
	const channel = await t.open();
	const used = await t.command(TagCommand, channel, { tag: tag.id });
	assert.equal(embedText(used.responses.at(-1).data), 'By Staff for Staff Staff');

	const before = channel.sent.length;
	await t.say(channel, t.staff, 'you can get a refund');
	await eventually(() => channel.sent.length > before);
	const sent = channel.sent.slice(before);
	assert.equal(sent.length, 1, 'only the message itself, posted again as "Staff"');
	assertHidden([dump(sent)], t.staff);
	await t.say(channel, t.creator, 'I want a refund');
	assert.match(embedText(channel.sent.at(-1)), new RegExp(`By <@${t.creator.id}>`), 'members still get the answer');
});

test('who sent an anonymous reply is kept even when messages aren\'t archived', async () => {
	const t = await setup({ archive: false });
	const channel = await t.open();
	const before = new Set(channel.messages.cache.keys());
	await t.say(channel, t.staff, 'relayed');
	await t.command(AnonymousCommand, channel, { message: 'from the command' });
	const replies = await eventually(async () => {
		const { anonymousReplies } = await t.row(channel);
		return anonymousReplies.length === 2 && anonymousReplies;
	});
	assert.equal((await t.row(channel)).archivedMessages.length, 0);
	assert.ok(replies, 'both were saved');
	assert.ok(replies.every(reply => reply.userId === t.staff.id));
	const visible = [...channel.messages.cache.keys()].filter(id => !before.has(id));
	assert.deepEqual(replies.map(reply => reply.id).sort(), visible.sort(), 'by the IDs of the messages people can see');
	const admin = await api.as(t.admin.id)('GET', `${t.adminURL}/tickets/${channel.id}`);
	assert.ok(!admin.text.includes('anonymousReplies') && !admin.text.includes(t.staff.id));

	// the owner's export has them, and importing it again keeps them
	t.guild.ownerId = t.admin.id;
	const { app } = api;
	const full = await t.client.prisma.ticket.findUnique({
		include: {
			anonymousReplies: true,
			archivedChannels: true,
			archivedMessages: true,
			archivedRoles: true,
			archivedUsers: true,
			feedback: true,
			questionAnswers: true,
		},
		where: { id: channel.id },
	});
	const line = JSON.parse(await pools.export.queue(w => w.exportTicket(full)));
	delete line.anonymousStaff; // as in older exports
	const file = zip({
		'settings.json': JSON.stringify({
			categories: [{
				...t.category,
				guildId: undefined,
				questions: [],
			}],
			tags: [],
		}),
		'tickets.jsonl': JSON.stringify(line),
	});
	const boundary = 'x-boundary';
	const token = app.jwt.sign({
		createdAt: Date.now(),
		expiresAt: Date.now() + 60e3,
		id: t.admin.id,
		scopes: ['identify', 'guilds', 'applications.commands.permissions.update'],
	});
	const imported = await app.inject({
		headers: {
			'authorization': `Bearer ${token}`,
			'content-type': `multipart/form-data; boundary=${boundary}`,
		},
		method: 'POST',
		payload: Buffer.concat([
			Buffer.from(`--${boundary}\r\ncontent-disposition: form-data; name="file"; filename="a.zip"\r\ncontent-type: application/zip\r\n\r\n`),
			file,
			Buffer.from(`\r\n--${boundary}--\r\n`),
		]),
		url: `${t.adminURL}/import`,
	});
	assert.match(imported.body, /All data has been imported/);
	const kept = await t.client.prisma.identityRecord.findMany({ where: { guildId: t.guild.id } });
	assert.deepEqual(kept.map(record => record.recordId).sort(), visible, 'the replaced data\'s identities are kept too');
	const after = await t.row(channel);
	assert.deepEqual(after.anonymousReplies.map(reply => [reply.id, reply.userId]).sort(), replies.map(reply => [reply.id, reply.userId]).sort());
	assert.equal(after.anonymousStaff, true, 'older exports: from the category');
});

test('looking up a member\'s tickets doesn\'t show another category\'s to staff who can\'t see them', async () => {
	const t = await setup({ anonymous: false });
	const channel = await t.open({ topic: 'private matter' });
	const otherRole = makeRole(t.guild);
	await seedCategory(t.client, t.guild, {
		name: 'Other',
		staffRoles: [otherRole.id],
	});
	const otherStaff = makeMember(t.guild, { roles: [otherRole.id] });
	const transcript = Object.create(TranscriptCommand.prototype);
	t.client.commands = { commands: { slash: new Collection([['transcript', transcript]]) } };
	const completer = Object.create(TicketCompleter.prototype);
	completer.client = t.client;
	completer.cache = t.client.keyv;
	const lookUp = member => {
		const interaction = makeInteraction({ member });
		return completer.getOptions('', {
			interaction,
			open: true,
			userId: t.creator.id,
		});
	};
	assert.deepEqual((await lookUp(t.staff)).map(o => o.value), [channel.id]);
	assert.deepEqual(await lookUp(otherStaff), []);
});

test('a new ticket can\'t show the topic of a ticket its creator can\'t see', async () => {
	const t = await setup({ anonymous: false });
	const channel = await t.open({ topic: 'private matter' });
	const otherRole = makeRole(t.guild);
	await seedCategory(t.client, t.guild, {
		name: 'Other',
		staffRoles: [otherRole.id],
	});
	const otherStaff = makeMember(t.guild, { roles: [otherRole.id] });
	const copy = await t.open({
		member: otherStaff,
		referencesTicketId: channel.id,
	});
	assert.ok(!dump(copy.sent).includes('private matter'));
	assert.equal((await t.row(copy)).referencesTicketId, null);
	const own = await t.open({ referencesTicketId: channel.id });
	assert.ok(dump(own.sent).includes('private matter'), 'their own ticket still can be');
});

test('members who are timed out can\'t reply from the portal', async () => {
	const t = await setup({ anonymous: false });
	const channel = await t.open();
	const reply = () => api.as(t.creator.id)('POST', `${t.url}/${channel.id}/messages`, { content: 'hello' });
	assert.equal((await reply()).status, 201);
	t.creator.isCommunicationDisabled = () => true;
	const count = channel.sent.length;
	assert.equal((await reply()).status, 403);
	assert.equal(channel.sent.length, count);
});

test('staff roles and categories stop working as soon as they\'re deleted', async () => {
	const t = await setup();
	await t.open();
	assert.ok(await isStaff(t.guild, t.staff.id));
	assert.ok(await t.client.tickets.getCategory(t.category.id));
	assert.equal((await api.as(t.admin.id)('DELETE', t.adminURL)).status, 200);
	assert.equal(await isStaff(t.guild, t.staff.id), false);
	assert.equal(await t.client.tickets.getCategory(t.category.id), null);
	assert.equal(await t.client.tickets.getNextNumber(t.guild.id), 1);

	const { category } = await seedCategory(t.client, t.guild, { staffRoles: [t.staffRole.id] });
	assert.ok(await t.client.tickets.getCategory(category.id));
	assert.equal((await api.as(t.admin.id)('DELETE', `${t.adminURL}/categories/${category.id}`)).status, 200);
	assert.equal(await t.client.tickets.getCategory(category.id), null);
	assert.equal(await isStaff(t.guild, t.staff.id), false);
});

/** An anonymous member's ticket with an anonymous reply, and an anonymous poll with a vote */
async function anonymousData(t) {
	const channel = await t.open();
	await t.client.tickets.claim(makeInteraction({
		channel,
		member: t.staff,
	}));
	await t.say(channel, t.staff, 'a secret answer');
	await eventually(async () => {
		const row = await t.row(channel);
		return row.anonymousReplies.length === 1 && row.archivedMessages.some(m => m.realAuthorId);
	});
	assert.ok(await t.client.tickets.archiver.saveMessage(channel.id, makeMessage(channel, {
		author: t.staff.user,
		content: 'from before authors were hidden',
	})));
	const poll = await t.client.prisma.poll.create({
		data: {
			anonymous: true,
			channelId: channel.id,
			createdById: t.staff.id,
			guildId: t.guild.id,
			options: ['Yes', 'No'],
			question: 'Secret question?',
			votes: {
				create: [{
					option: 1,
					userId: t.creator.id,
				}],
			},
		},
	});
	return {
		channel,
		poll,
		records: () => t.client.prisma.identityRecord.findMany({ where: { guildId: t.guild.id } }),
		row: await t.row(channel),
	};
}

const DELETIONS = {
	'a category is deleted': t => api.as(t.admin.id)('DELETE', `${t.adminURL}/categories/${t.category.id}`),
	'the server is reset': t => api.as(t.admin.id)('DELETE', t.adminURL),
};

for (const [what, erase] of Object.entries(DELETIONS)) {
	test(`who anonymous people are is kept when ${what}`, async () => {
		const t = await setup({ anonymousCreator: true });
		const {
			channel, poll, records, row,
		} = await anonymousData(t);
		assert.equal(row.anonymousCreatorId, t.creator.id);
		assert.equal((await erase(t)).status, 200);
		assert.equal(await t.row(channel), null, 'the ticket is deleted');

		const kept = await records();
		const of = kind => kept.filter(record => record.kind === kind).map(record => [record.recordId, record.userId]).sort();
		assert.deepEqual(of('TICKET_OPENED'), [[channel.id, t.creator.id]]);
		assert.deepEqual(of('TICKET_CLAIMED'), [[channel.id, t.staff.id]]);
		const messages = [
			...row.anonymousReplies.map(reply => reply.id),
			...row.archivedMessages.filter(m => m.realAuthorId || m.authorId === t.staff.id).map(m => m.id),
		];
		assert.ok(messages.length >= 2);
		for (const id of messages) assert.ok(of('MESSAGE').some(([recordId, userId]) => recordId === id && userId === t.staff.id), id);
		const reset = what === 'the server is reset';
		assert.deepEqual(of('POLL_CREATED'), reset ? [[poll.id, t.staff.id]] : [], 'polls are only deleted by a reset');
		assert.deepEqual(of('POLL_VOTED'), reset ? [[poll.id, t.creator.id]] : []);
		assert.ok(kept.every(record => record.deletedById === t.admin.id), 'and who deleted them');
		assert.ok(!JSON.stringify(kept).includes('secret'), 'not what they wrote');

		// the server can still be used, and doing it again doesn't fail
		assert.equal((await api.as(t.admin.id)('DELETE', t.adminURL)).status, 200);
		assert.ok((await records()).length >= kept.length);
	});
}

test('only the owner\'s export has the kept identities, and ordinary people aren\'t kept', async () => {
	const { exportIdentities } = require('../../src/lib/identity-records');
	const t = await setup({ anonymousCreator: true });
	await anonymousData(t);
	await DELETIONS['the server is reset'](t);
	let lines = '';
	for await (const line of exportIdentities(t.client, t.guild.id)) lines += line;
	assert.ok(lines.includes(t.creator.id) && lines.includes(t.staff.id));
	for (const path of ['', '/tickets', '/categories', '/statistics?days=7']) {
		const { text } = await api.as(t.admin.id)('GET', t.adminURL + path);
		assert.ok(!text.includes(t.creator.id) && !text.includes(t.staff.id), path);
	}
	assert.equal((await api.as(t.admin.id)('GET', `${t.adminURL}/export`)).status, 403, 'managers can\'t export');

	const normal = await setup({ anonymous: false });
	const channel = await normal.open();
	await normal.say(channel, normal.staff, 'hello');
	await DELETIONS['the server is reset'](normal);
	assert.equal(await normal.client.prisma.identityRecord.count({ where: { guildId: normal.guild.id } }), 0);
});
