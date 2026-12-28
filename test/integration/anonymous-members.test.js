/**
 * Anonymous members (lib/tickets/anonymous-member.js) and /anonymous. The most important check is at the end of
 * `everythingVisible`: nothing staff or admins can see says who the member is.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const {
	ChannelType, Collection,
} = require('discord.js');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	embedText, makeGuild, makeInteraction, makeMember, makeMessage, makeRole, makeTextChannel, makeUser, runComponent, snowflake,
} = require('../helpers/discord');
const { createTestAPI } = require('../helpers/api');
const MessageCreate = require('../../src/listeners/client/messageCreate');
const AnonymousButton = require('../../src/buttons/anonymous');
const AnonymousCommand = require('../../src/commands/slash/anonymous');
const AnonymousFeedback = require('../../src/modals/anonymous-feedback');
const AnonymousModal = require('../../src/modals/anonymous');
const CloseButton = require('../../src/buttons/close');
const TicketCompleter = require('../../src/autocomplete/ticket');
const TransferCommand = require('../../src/commands/slash/transfer');
const TranscriptCommand = require('../../src/commands/slash/transcript');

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

/** Text that includes builders' data and custom IDs, without following cyclic references */
const dump = value => {
	const seen = new WeakSet();
	return JSON.stringify(value, (key, v) => {
		if (typeof v === 'bigint') return String(v);
		if (typeof v === 'object' && v !== null) {
			if (seen.has(v)) return undefined;
			seen.add(v);
		}
		return ['client', 'guild'].includes(key) ? undefined : v;
	}) ?? '';
};

async function setup(seed = {}) {
	const { client } = ctx;
	api ??= await createTestAPI(client);
	const guild = makeGuild(client);
	const reasons = [];
	const create = guild.channels.create;
	guild.channels.create = async options => {
		reasons.push(options.reason);
		return create(options);
	};
	const staffRole = makeRole(guild);
	const logs = makeTextChannel(guild, { name: 'logs' });
	const {
		settings, ...rest
	} = seed;
	const { category } = await seedCategory(client, guild, {
		anonymousCreator: true,
		memberLimit: 10,
		settings: {
			logChannel: logs.id,
			...settings,
		},
		staffRoles: [staffRole.id],
		...rest,
	});
	const creator = makeMember(guild, { user: makeUser({ username: 'casey' }) });
	creator.send = async payload => {
		payload.id = snowflake();
		creator.dms.push(payload);
		return {
			delete: async () => {},
			edit: async data => Object.assign(payload, data),
			id: payload.id,
			url: `https://discord.com/channels/@me/1/${payload.id}`,
		};
	};
	const staff = makeMember(guild, {
		roles: [staffRole.id],
		user: makeUser({ username: 'alex' }),
	});
	const open = async (options = {}) => {
		await client.keyv.clear(); // the creation rate limit
		const interaction = makeInteraction({
			member: creator,
			...options,
		});
		await client.tickets.create({
			categoryId: category.id,
			interaction,
			topic: options.topic,
		});
		await client.tickets.settle();
		return {
			channel: guild.created.at(-1),
			interaction,
		};
	};
	const dm = async (content, {
		attachments = [], pick = null, replyTo = null, user = creator.user,
	} = {}) => {
		const replies = [];
		const message = {
			attachments: new Collection(attachments.map(a => [a.name, a])),
			author: user,
			channel: { type: ChannelType.DM },
			content,
			id: snowflake(),
			reactions: [],
			react: async emoji => message.reactions.push(emoji),
			reference: replyTo ? { messageId: replyTo } : null,
			replies,
			reply: async payload => {
				replies.push(payload);
				return {
					awaitMessageComponent: async () => {
						if (!pick) throw new Error('time');
						return {
							deferUpdate: async () => {},
							values: [pick],
						};
					},
					delete: async () => {},
				};
			},
			stickers: new Collection(),
		};
		await runComponent(MessageCreate, client, message);
		return message;
	};
	const say = async (channel, member, content) => {
		const message = makeMessage(channel, {
			author: member.user,
			content,
		});
		await runComponent(MessageCreate, client, message);
		return message;
	};
	const press = async (channel, action, member = creator) => {
		const interaction = makeInteraction({
			channel: null,
			member,
		});
		interaction.guild = null; // it's a DM
		await runComponent(AnonymousButton, client, {
			do: action,
			ticket: channel.id,
		}, interaction);
		return interaction;
	};
	return {
		category,
		client,
		creator,
		dm,
		guild,
		logs,
		open,
		press,
		reasons,
		say,
		staff,
		staffRole,
		url: `/api/guilds/${guild.id}/tickets`,
	};
}

function transcriptCommand(client) {
	const cmd = Object.create(TranscriptCommand.prototype);
	cmd.client = client;
	cmd.template = readFileSync('src/user/templates/transcript.md.mustache', 'utf8');
	client.config.templates = { transcript: 'transcript.md' };
	return cmd;
}

test('anonymous members: nothing staff or admins can see says who they are, but the database and log do', async () => {
	const t = await setup({
		anonymous: false,
		channelName: 'ticket-{username}-{num}',
		openingMessage: 'Hi {name} {username} {displayname}',
		pingRoleRules: [],
		transcriptChannel: undefined,
	});
	const {
		client, creator, guild, staff,
	} = t;
	const {
		channel, interaction,
	} = await t.open({ topic: 'something private' });
	assert.match(embedText(interaction.responses.at(-1).data), /anonymous/);
	assert.match(embedText(creator.dms[0]), /safety or legal reasons/, 'they\'re told their identity is kept');
	assert.equal(channel.permissionOverwrites.cache.has(creator.id), false, 'not in the channel');

	// both ways
	const sent = await t.dm('hello @everyone', {
		attachments: [{
			name: 'proof.png',
			url: 'https://cdn.discordapp.com/attachments/1/2/proof.png',
		}],
	});
	assert.deepEqual(sent.reactions, ['✅']);
	const relayed = channel.sent.at(-1);
	assert.equal(relayed.embeds[0].data.author.name, 'Anonymous member');
	assert.equal(relayed.embeds[0].data.description, 'hello @everyone');
	assert.equal(relayed.files[0].name, 'proof.png');
	assert.deepEqual(relayed.allowedMentions, { parse: [] });

	await t.say(channel, staff, 'how can I help?');
	const named = await eventually(() => creator.dms.find(d => embedText(d) === 'how can I help?'));
	assert.equal(named.embeds[0].data.author.name, 'alex', 'staff use their own name');

	const command = makeInteraction({
		channel,
		member: staff,
		options: { message: 'and this is secret' },
		type: 'command',
	});
	command.options.getAttachment = () => null;
	await runComponent(AnonymousCommand, client, command);
	const hidden = creator.dms.find(d => embedText(d) === 'and this is secret');
	assert.equal(hidden.embeds[0].data.author.name, 'Staff', 'or not, for one reply');
	assert.ok(!dump(hidden).includes(staff.id) && !dump(hidden).includes('alex'));

	// from the portal, as the member, and as staff
	const member = api.as(creator.id);
	const asStaff = api.as(staff.id);
	assert.equal((await member('POST', `${t.url}/${channel.id}/messages`, { content: 'from the web' })).status, 201);
	assert.equal(channel.sent.at(-1).embeds[0].data.author.name, 'Anonymous member');
	const webReply = await asStaff('POST', `${t.url}/${channel.id}/messages`, {
		anonymous: true,
		content: 'secret web reply',
	});
	assert.equal(webReply.body.message.author.displayName, 'Staff');
	assert.ok(creator.dms.some(d => embedText(d) === 'secret web reply'));

	// the member can see their own ticket in the portal
	const own = await member('GET', t.url);
	assert.deepEqual(own.body.tickets.map(x => x.id), [channel.id]);
	assert.equal((await member('GET', `${t.url}/@me`)).body.length, 1);

	// they close it from their DMs, and staff agree
	const close = await t.press(channel, 'close');
	assert.match(embedText(close.responses.at(-1).data), /Staff have been asked/);
	const accept = makeInteraction({
		channel,
		member: staff,
	});
	const admin = makeMember(guild, { admin: true });
	const everythingVisible = [
		dump(channel.sent),
		channel.name,
		channel.topic,
		...t.reasons,
		(await asStaff('GET', t.url)).text,
		(await asStaff('GET', `${t.url}/${channel.id}`)).text,
		(await asStaff('GET', `${t.url}/${channel.id}/messages`)).text,
	];
	assert.equal((await asStaff('GET', t.url)).body.tickets.length, 1);
	await runComponent(CloseButton, client, {
		accepted: true,
		expect: 'staff',
	}, accept);
	assert.equal((await client.prisma.ticket.findUnique({ where: { id: channel.id } })).open, false);
	assert.match(embedText(creator.dms.at(-1)), /has been closed/);

	const cmd = transcriptCommand(client);
	const transcript = makeInteraction({
		channel,
		member: staff,
	});
	await cmd.run(transcript, channel.id);
	const file = transcript.responses.at(-1).data.files[0];
	const text = file.attachment.toString();
	assert.match(text, /Anonymous member/);
	assert.match(text, /hello @everyone/);
	assert.match(text, /and this is secret/);
	assert.match(text, /alex/, 'the named reply');

	await eventually(() => t.logs.sent.length >= 2);
	const { buildPayload } = require('../../src/lib/tickets/webhook-events');
	const row = await client.prisma.ticket.findUnique({
		include: { category: true },
		where: { id: channel.id },
	});
	const asAdmin = api.as(admin.id);
	everythingVisible.push(
		text, file.name, dump(channel.sent), dump(t.logs.sent), dump(accept.responses),
		JSON.stringify(buildPayload('ticket.created', row)), JSON.stringify(buildPayload('ticket.closed', row)),
		(await asAdmin('GET', `/api/admin/guilds/${guild.id}/tickets`)).text,
		(await asAdmin('GET', `/api/admin/guilds/${guild.id}/tickets/${channel.id}`)).text,
		(await asAdmin('GET', t.url)).text,
		(await asAdmin('GET', `${t.url}/${channel.id}/messages`)).text,
		(await asAdmin('GET', `${t.url}?creator=${creator.id}`)).text,
	);
	for (const visible of everythingVisible) {
		assert.ok(visible, 'something was checked');
		assert.ok(!visible.includes(creator.id), `the member's ID is in: ${visible.slice(0, 300)}`);
		assert.ok(!visible.includes('casey'), `the member's name is in: ${visible.slice(0, 300)}`);
		assert.ok(!visible.includes('realAuthorId') && !visible.includes('anonymousCreatorId'));
	}
	// who wrote the anonymous staff replies
	const raw = JSON.parse(everythingVisible.at(-4));
	const messages = raw.archivedMessages.filter(m => m.content.includes('secret'));
	assert.equal(messages.length, 2);
	assert.ok(messages.every(m => m.authorId === '0'));

	// for safety and legal reasons, the operator can find out
	assert.equal(row.anonymousCreatorId, creator.id);
	const authors = (await client.prisma.archivedMessage.findMany({ where: { ticketId: channel.id } })).map(m => m.realAuthorId).filter(Boolean);
	assert.deepEqual(authors.sort(), [creator.id, creator.id, staff.id, staff.id].sort());
	assert.ok(client.log.entries.some(e => e.join(' ').includes('Anonymous member message') && e.join(' ').includes(creator.id)));
	assert.ok(client.log.entries.some(e => e.join(' ').includes('Anonymous reply') && e.join(' ').includes(staff.id)));
});

test('a server can use its own notice in the first message of an anonymous ticket', async () => {
	const t = await setup({ settings: { anonymousTicketNotice: 'Only the owner can look up who you are.' } });
	await t.open({ topic: 'something private' });
	const text = embedText(t.creator.dms[0]);
	assert.match(text, /Only the owner can look up who you are\./);
	assert.doesNotMatch(text, /safety or legal reasons/);
	assert.match(text, /don't write anything that says who you are/, 'how it works is always explained');
	const ticket = await t.client.prisma.ticket.findFirst({ where: { guildId: t.guild.id } });
	assert.equal(ticket.anonymousCreatorId, t.creator.id, 'who they are is still kept');
});

test('anonymous members: staff looking up someone\'s tickets don\'t find their anonymous ones', async () => {
	const t = await setup();
	const { channel } = await t.open();
	const completer = Object.create(TicketCompleter.prototype);
	completer.client = t.client;
	completer.cache = new Map();
	t.client.commands = { commands: { slash: new Map([['transcript', transcriptCommand(t.client)]]) } };
	const search = member => completer.getOptions('', {
		interaction: makeInteraction({ member }),
		open: true,
		userId: t.creator.id,
	});
	assert.deepEqual((await search(t.creator)).map(o => o.value), [channel.id], 'they find their own');
	assert.deepEqual(await search(t.staff), [], 'staff don\'t, even right after (the results are cached)');
});

test('anonymous members: refused when they can\'t get DMs, and limits still count their tickets', async () => {
	const t = await setup({ memberLimit: 1 });
	const { send } = t.creator;
	t.creator.send = async () => {
		throw new Error('Cannot send messages to this user');
	};
	const refused = await t.open();
	assert.equal(refused.channel, undefined, 'no channel was made');
	assert.match(embedText(refused.interaction.responses.at(-1).data), /can't message you/);

	t.creator.send = send;
	assert.ok((await t.open()).channel);
	t.client.tickets.$count.categories = {}; // e.g. after a restart
	const { interaction } = await t.open();
	assert.equal(t.guild.created.length, 1, 'the member limit applies');
	assert.match(embedText(interaction.responses.at(-1).data), /already have/i);
});

test('anonymous members: DMs go to the right ticket, or none', async () => {
	const t = await setup();
	const { channel: first } = await t.open();
	const intro = t.creator.dms[0].id;
	const { channel: second } = await t.open();
	const texts = channel => channel.sent.map(embedText);

	// keyv was cleared by open(), as after a restart
	await t.client.keyv.set(`anonymous-member/dm:${intro}`, first.id);
	await t.dm('for the first', { replyTo: intro });
	assert.ok(texts(first).includes('for the first'));
	assert.ok(!texts(second).includes('for the first'));

	await t.dm('for the second', { pick: second.id });
	assert.ok(texts(second).includes('for the second') && !texts(first).includes('for the second'));

	const unsent = await t.dm('never chosen');
	assert.deepEqual(unsent.reactions, []);
	assert.ok(![...texts(first), ...texts(second)].includes('never chosen'));

	await t.client.tickets.finallyClose(first.id, {});
	const late = await t.dm('too late', { replyTo: intro });
	assert.match(embedText(late.replies[0]), /closed/);
	assert.ok(!texts(second).includes('too late'), 'not sent to the other ticket');

	// a stranger's DM isn't for a ticket, and buttons only work for the member
	const pressed = await t.press(second, 'close', t.staff);
	assert.match(embedText(pressed.responses.at(-1).data), /closed/);
	assert.equal(t.client.tickets.$stale.has(second.id), false);
});

test('anonymous members: timed out, left or too fast', async () => {
	const t = await setup();
	const { channel } = await t.open();
	const before = channel.sent.length;
	const timedOut = t.creator.isCommunicationDisabled;
	t.creator.isCommunicationDisabled = () => true;
	assert.match(embedText((await t.dm('hi')).replies[0]), /can't send messages/);
	t.creator.isCommunicationDisabled = timedOut;
	t.guild.members.cache.delete(t.creator.id);
	assert.match(embedText((await t.dm('hi')).replies[0]), /can't send messages/);
	assert.equal(channel.sent.length, before);

	await t.say(channel, t.staff, 'are you there?');
	assert.ok(await eventually(() => channel.sent.some(p => /couldn't be sent/.test(embedText(p)))), 'staff are told');

	t.guild.members.cache.set(t.creator.id, t.creator);
	const sent = [];
	for (let i = 0; i < 6; i++) sent.push(await t.dm(`message ${i}`));
	assert.equal(sent.filter(m => m.reactions.length).length, 5);
	assert.match(embedText(sent.at(-1).replies[0]), /too quickly/);
});

test('anonymous members: staff\'s close requests are answered by DM, with feedback', async () => {
	const t = await setup({ enableFeedback: true });
	const { channel } = await t.open();
	const request = () => {
		const interaction = makeInteraction({
			channel,
			member: t.staff,
		});
		return t.client.tickets.beforeRequestClose(interaction).then(() => interaction);
	};
	const asked = await request();
	assert.deepEqual(asked.responses.at(-1).data.components, [], 'nobody in the channel can answer');
	assert.ok(!dump(asked.responses).includes(t.creator.id));
	assert.match(JSON.stringify(t.creator.dms.at(-1).components), /accept/);

	await t.press(channel, 'reject');
	assert.equal(t.client.tickets.$stale.has(channel.id), false);
	assert.match(embedText(channel.sent.at(-1)), /Anonymous member rejected/);

	await request();
	const accept = await t.press(channel, 'accept');
	const modal = accept.responses.at(-1);
	assert.equal(modal.kind, 'showModal');
	const submit = makeInteraction({
		fields: {
			comment: 'thanks',
			rating: '5',
		},
		member: t.creator,
		type: 'modal',
	});
	submit.guild = null;
	await runComponent(AnonymousFeedback, t.client, JSON.parse(modal.data.data.custom_id), submit);
	const row = await t.client.prisma.ticket.findUnique({
		include: { feedback: true },
		where: { id: channel.id },
	});
	assert.equal(row.open, false);
	assert.equal(row.closedById, t.staff.id);
	assert.equal(row.feedback.rating, 5);
	assert.equal(row.feedback.userId, null, 'feedback doesn\'t say who gave it');
});

test('anonymous members: thread tickets, moving and transferring don\'t show them', async () => {
	const t = await setup();
	const { channel } = await t.open();
	const transfer = makeInteraction({
		channel,
		member: t.staff,
		options: { member: t.staff },
		type: 'command',
	});
	await runComponent(TransferCommand, t.client, transfer);
	assert.match(embedText(transfer.responses.at(-1).data), /anonymous member/);
	assert.equal((await t.client.prisma.ticket.findUnique({ where: { id: channel.id } })).createdById, t.client.user.id);

	const { category: target } = await seedCategory(t.client, t.guild, {
		channelName: 'moved-{username}',
		name: 'Other',
	});
	await runComponent(require('../../src/commands/slash/move'), t.client, makeInteraction({
		channel,
		member: t.staff,
		options: { category: target.id },
		type: 'command',
	}));
	const moved = await t.client.prisma.ticket.findUnique({ where: { id: channel.id } });
	assert.equal(moved.categoryId, target.id);
	assert.equal(moved.anonymousCreatorId, t.creator.id, 'still anonymous');
	assert.doesNotMatch(channel.name, /casey/);
	const overwrites = channel.permissionOverwrites.map(o => o.id?.id ?? o.id);
	assert.ok(overwrites.length > 1 && !overwrites.includes(t.creator.id));

	const threads = await setup({ channelType: 'THREAD' });
	const threadParent = makeTextChannel(threads.guild);
	await threads.client.prisma.category.update({
		data: { threadParent: threadParent.id },
		where: { id: threads.category.id },
	});
	await threads.open();
	const [thread] = threadParent.threads.created;
	assert.ok(thread);
	assert.equal(thread.members.cache.has(threads.creator.id), false);
});

test('anonymous members and staff: both sides hidden when both settings are on', async () => {
	const t = await setup({ anonymous: true });
	const { channel } = await t.open();
	await t.dm('hello');
	const original = await t.say(channel, t.staff, 'hi there');
	const forwarded = await eventually(() => t.creator.dms.find(d => embedText(d) === 'hi there'));
	assert.equal(forwarded.embeds[0].data.author.name, 'Staff');
	assert.ok(await eventually(() => original.deleted));
	await eventually(() => t.client.prisma.archivedMessage.findUnique({ where: { id: original.id } }));
	const res = await api.as(t.creator.id)('GET', `${t.url}/${channel.id}/messages`);
	const people = res.body.messages.filter(m => !m.author.bot).map(m => m.author.displayName);
	assert.deepEqual(people, ['Anonymous member', 'Staff']);
	assert.ok(!res.text.includes(t.staff.id));
});

test('/anonymous: in normal tickets too, only for staff, and with a form', async () => {
	const t = await setup({ anonymousCreator: false });
	const { channel } = await t.open();
	assert.ok(channel.permissionOverwrites.cache.has(t.creator.id), 'a normal ticket');
	const use = async (member, message) => {
		const interaction = makeInteraction({
			channel,
			member,
			options: { message },
			type: 'command',
		});
		interaction.options.getAttachment = () => null;
		await runComponent(AnonymousCommand, t.client, interaction);
		return interaction;
	};
	const count = channel.sent.length;
	const denied = await use(t.creator, 'I am staff');
	assert.match(embedText(denied.responses.at(-1).data), /Only staff/);
	assert.equal(channel.sent.length, count);

	const form = await use(t.staff, null);
	assert.equal(form.responses.at(-1).kind, 'showModal');
	const submit = makeInteraction({
		channel,
		fields: { message: 'two\nlines' },
		member: t.staff,
		type: 'modal',
	});
	await runComponent(AnonymousModal, t.client, {}, submit);
	assert.equal(submit.responses[0].data.flags, 64, 'only they can see that they used it');
	assert.equal(embedText(channel.sent.at(-1)), 'two\nlines');
	assert.ok(!dump(channel.sent).includes(t.staff.id));

	const row = await t.client.prisma.ticket.findUnique({
		include: { archivedMessages: true },
		where: { id: channel.id },
	});
	assert.equal(row.waitingOn, 'CREATOR');
	assert.ok(row.firstResponseAt);
	const message = row.archivedMessages.find(m => m.realAuthorId);
	assert.equal(message.authorId, '0');
	assert.equal(message.realAuthorId, t.staff.id);

	// members can't make their own web replies look like staff's
	const res = await api.as(t.creator.id)('POST', `${t.url}/${channel.id}/messages`, {
		anonymous: true,
		content: 'pretending',
	});
	assert.equal(res.body.message.author.username, 'casey');
	const ticket = await api.as(t.staff.id)('GET', `${t.url}/${channel.id}`);
	assert.equal(ticket.body.permissions.canReplyAnonymously, true);
});
