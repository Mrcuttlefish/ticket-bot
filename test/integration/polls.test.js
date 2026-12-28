/**
 * Polls: /poll, voting, closing, the dashboard's API, and keeping anonymous voters secret but traceable.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const { createTestAPI } = require('../helpers/api');
const {
	embedText, makeGuild, makeInteraction, makeMember, makeRole, makeTextChannel, runComponent,
} = require('../helpers/discord');
const { PermissionsBitField } = require('discord.js');
const PollCommand = require('../../src/commands/slash/poll');
const PollButton = require('../../src/buttons/poll');
const VotersButton = require('../../src/buttons/poll-voters');
const { exportPolls } = require('../../src/lib/polls/transfer');
const { zip } = require('../helpers/zip');
const PollCompleter = require('../../src/autocomplete/poll');

const ctx = useTestClient();
let api;

async function server({ settings } = {}) {
	const { client } = ctx;
	api ??= await createTestAPI(client);
	const guild = makeGuild(client);
	const staffRole = makeRole(guild, { name: 'staff' });
	const logs = makeTextChannel(guild, { name: 'logs' });
	await seedCategory(client, guild, {
		settings: {
			logChannel: logs.id,
			...settings,
		},
		staffRoles: [staffRole.id],
	});
	const staff = makeMember(guild, { roles: [staffRole.id] });
	const admin = makeMember(guild, { admin: true });
	const channel = makeTextChannel(guild, { name: 'general' });
	return {
		admin,
		asAdmin: api.as(admin.id),
		channel,
		client,
		guild,
		logs,
		staff,
		url: `/api/admin/guilds/${guild.id}/polls`,
	};
}

const command = async (client, member, channel, options) => {
	const interaction = makeInteraction({
		channel,
		member,
		options,
		type: 'command',
	});
	await runComponent(PollCommand, client, interaction);
	return interaction;
};

const createPoll = async ({
	channel, client, staff,
}, options = {}) => {
	await command(client, staff, channel, {
		anonymous: false,
		option_1: 'Red',
		option_2: 'Green',
		option_3: 'Blue',
		question: 'Which colour?',
		subcommand: 'create',
		...options,
	});
	await client.tickets.settle();
	return await client.prisma.poll.findFirst({
		orderBy: { createdAt: 'desc' },
		where: { guildId: channel.guild.id },
	});
};

const press = async (client, member, poll, option) => {
	const interaction = makeInteraction({ member });
	await runComponent(PollButton, client, {
		action: 'poll',
		option,
		poll: poll.id,
	}, interaction);
	await client.tickets.settle();
	return embedText(interaction.responses.at(-1).data);
};

const votesOf = (client, poll, member) => client.prisma.pollVote.findMany({
	orderBy: { option: 'asc' },
	where: {
		pollId: poll.id,
		userId: member.id,
	},
}).then(votes => votes.map(vote => vote.option));

const messageOf = (channel, poll) => channel.messages.cache.get(poll.messageId);
const everythingIn = value => JSON.stringify(value, (_, v) => (typeof v === 'bigint' ? String(v) : v));
const payloadsOf = channel => everythingIn([channel.sent, channel.edits.map(edit => edit.data)]);

test('/poll create posts a named poll, and votes update it', async () => {
	const context = await server();
	const {
		channel, client, guild, staff,
	} = context;
	const poll = await createPoll(context);
	assert.equal(poll.anonymous, false);
	assert.equal(poll.results, 'LIVE');
	assert.deepEqual(poll.options, ['Red', 'Green', 'Blue']);
	const message = messageOf(channel, poll);
	assert.match(embedText(message), /Which colour\?/);
	assert.match(embedText(message), new RegExp(`Created by <@${staff.id}>`));

	const voter = makeMember(guild);
	assert.match(await press(client, voter, poll, 0), /saved/);
	assert.deepEqual(await votesOf(client, poll, voter), [0]);
	assert.match(embedText(message), /Red\n▰{10} 100% \(1\)/);

	await press(client, voter, poll, 2);
	assert.deepEqual(await votesOf(client, poll, voter), [2], 'only one choice, so the vote moves');

	assert.match(await press(client, voter, poll, 2), /removed/);
	assert.deepEqual(await votesOf(client, poll, voter), [], 'pressing it again takes it back');
});

test('members can choose up to the limit, even when clicking quickly', async () => {
	const context = await server();
	const {
		client, guild,
	} = context;
	const poll = await createPoll(context, { choices: 2 });
	const voter = makeMember(guild);
	const replies = await Promise.all([0, 1, 2].map(option => press(client, voter, poll, option)));
	assert.equal((await votesOf(client, poll, voter)).length, 2);
	assert.equal(replies.filter(reply => /only choose 2/.test(reply)).length, 1);
});

test('only staff can create polls, and only creators and Manage Server can close or delete them', async () => {
	const context = await server();
	const {
		admin, channel, client, guild, staff,
	} = context;
	const member = makeMember(guild);
	const refused = await command(client, member, channel, {
		anonymous: true,
		option_1: 'a',
		option_2: 'b',
		question: 'q',
		subcommand: 'create',
	});
	assert.match(embedText(refused.responses.at(-1).data), /Only staff/);
	assert.equal(await client.prisma.poll.count({ where: { guildId: guild.id } }), 0);

	const poll = await createPoll(context);
	const otherStaff = makeMember(guild, { roles: [...staff.roles.cache.keys()] });
	for (const subcommand of ['close', 'delete']) {
		const interaction = await command(client, otherStaff, channel, {
			poll: poll.id,
			subcommand,
		});
		assert.match(embedText(interaction.responses.at(-1).data), /not found/);
	}
	const completions = async who => {
		const interaction = makeInteraction({
			member: who,
			options: { subcommand: 'close' },
		});
		let options;
		interaction.respond = async data => (options = data);
		await runComponent(PollCompleter, client, 'colour', null, interaction);
		return options.map(option => option.value);
	};
	assert.deepEqual(await completions(otherStaff), []);
	assert.deepEqual(await completions(staff), [poll.id]);
	assert.deepEqual(await completions(admin), [poll.id]);

	await command(client, admin, channel, {
		poll: poll.id,
		subcommand: 'close',
	});
	assert.equal((await client.prisma.poll.findUnique({ where: { id: poll.id } })).closedById, admin.id);
	assert.deepEqual(await completions(staff), []);
});

test('polls need a channel the member and the bot can send messages in, in the same server', async () => {
	const context = await server();
	const {
		channel, client, guild, staff,
	} = context;
	const elsewhere = makeTextChannel(makeGuild(client));
	const input = {
		anonymous: true,
		channel: elsewhere.id,
		options: ['a', 'b'],
		question: 'q',
	};
	await assert.rejects(client.polls.create({
		input,
		member: staff,
	}), /text channel in this server/);
	input.channel = channel.id;
	const only = allowed => member => new PermissionsBitField(member === allowed ? PermissionsBitField.All : 0n);
	channel.permissionsFor = only(guild.members.me);
	await assert.rejects(client.polls.create({
		input,
		member: staff,
	}), /you can't send/);
	channel.permissionsFor = only(staff);
	await assert.rejects(client.polls.create({
		input,
		member: staff,
	}), /the bot needs/);
	assert.equal(await client.prisma.poll.count({ where: { guildId: guild.id } }), 0);
});

test('a poll that can\'t be posted isn\'t kept', async () => {
	const context = await server();
	const {
		channel, client, guild, staff,
	} = context;
	channel.send = async () => {
		throw new Error('Missing Access');
	};
	await assert.rejects(client.polls.create({
		input: {
			anonymous: true,
			channel: channel.id,
			options: ['a', 'b'],
			question: 'q',
		},
		member: staff,
	}), /Missing Access/);
	assert.equal(await client.prisma.poll.count({ where: { guildId: guild.id } }), 0);
});

test('anonymous polls never show who voted or who made them, but the bot keeps it', async () => {
	const context = await server();
	const {
		admin, asAdmin, channel, client, guild, logs, staff, url,
	} = context;
	const poll = await createPoll(context, { anonymous: true });
	assert.equal(poll.results, 'CLOSED', 'results are hidden until it closes, unless its creator chose otherwise');
	const voter = makeMember(guild);
	assert.match(await press(client, voter, poll, 1), /private record/, 'voters are told');
	assert.doesNotMatch(embedText(messageOf(channel, poll)), /%/, 'no results yet');

	const seeVoters = async () => {
		const interaction = makeInteraction({ member: admin });
		await runComponent(VotersButton, client, { poll: poll.id }, interaction);
		return everythingIn(interaction.responses);
	};
	const seen = [await seeVoters()];
	const open = await asAdmin('GET', `${url}/${poll.id}`);
	assert.equal(open.status, 200);
	assert.equal(open.body.voterList, null);
	assert.equal(open.body.createdBy, null);
	assert.deepEqual(open.body.options.map(option => option.votes), [null, null, null], 'hidden in the API too');
	assert.equal(open.body.voters, 1);
	seen.push(open.text);

	await client.polls.close(poll, staff.id);
	await client.tickets.settle();
	const closed = await asAdmin('GET', `${url}/${poll.id}`);
	assert.deepEqual(closed.body.options.map(option => option.votes), [0, 1, 0]);
	assert.equal(closed.body.voterList, null);
	assert.match(embedText(messageOf(channel, poll)), /Green 🏆/);
	seen.push(closed.text, (await asAdmin('GET', url)).text, await seeVoters(), payloadsOf(channel), payloadsOf(logs));
	assert.match(payloadsOf(logs), /Staff created a poll/);
	for (const text of seen) {
		assert.ok(!text.includes(voter.id), 'the voter isn\'t shown');
		assert.ok(!text.includes(staff.id), 'the creator isn\'t shown');
	}

	await asAdmin('DELETE', `${url}/${poll.id}`);
	assert.equal((await asAdmin('GET', `${url}/${poll.id}`)).status, 404);
	assert.equal(messageOf(channel, poll), undefined, 'the message is deleted');
	assert.deepEqual(await votesOf(client, poll, voter), [1], 'deleting a poll keeps who voted');
	const stored = await client.prisma.poll.findUnique({ where: { id: poll.id } });
	assert.equal(stored.createdById, staff.id);
	assert.equal(stored.deletedById, admin.id);
	assert.ok(client.log.entries.some(([level, line]) => level === 'info.polls' && line.includes(voter.id) && line.includes(poll.id)), 'votes are in the bot\'s own log');
});

test('named polls show who voted, but not while the results are hidden', async () => {
	const context = await server();
	const {
		asAdmin, client, guild, staff, url,
	} = context;
	const poll = await createPoll(context, { results: 'CLOSED' });
	const voter = makeMember(guild);
	await press(client, voter, poll, 0);
	assert.equal((await asAdmin('GET', `${url}/${poll.id}`)).body.voterList, null);
	await client.polls.close(poll, staff.id);
	const { body } = await asAdmin('GET', `${url}/${poll.id}`);
	assert.deepEqual(body.voterList.map(list => list.map(user => user.id)), [[voter.id], [], []]);
	assert.equal(body.createdBy.id, staff.id);
	const interaction = makeInteraction({ member: voter });
	await runComponent(VotersButton, client, { poll: poll.id }, interaction);
	assert.ok(everythingIn(interaction.responses).includes(`<@${voter.id}>`));
});

test('polls close when their time is up, and don\'t take votes after that', async () => {
	const context = await server();
	const {
		channel, client, guild,
	} = context;
	const poll = await createPoll(context, { duration: '1h' });
	assert.ok(Math.abs(poll.closesAt - Date.now() - 3600e3) < 60e3);
	const voter = makeMember(guild);
	await press(client, voter, poll, 0);
	await client.polls.closeExpired();
	assert.equal((await client.prisma.poll.findUnique({ where: { id: poll.id } })).closedAt, null);

	await client.prisma.poll.update({
		data: { closesAt: new Date(Date.now() - 1000) },
		where: { id: poll.id },
	});
	assert.match(await press(client, voter, poll, 1), /closed/, 'even before the bot has closed it');
	await client.polls.closeExpired();
	const closed = await client.prisma.poll.findUnique({ where: { id: poll.id } });
	assert.ok(closed.closedAt);
	assert.equal(closed.closedById, null);
	assert.deepEqual(await votesOf(client, poll, voter), [0]);
	const message = messageOf(channel, poll);
	assert.match(embedText(message), /Red 🏆/);
	assert.ok(!everythingIn(message.components).includes('\\"action\\":\\"poll\\"'), 'no vote buttons');
});

test('a poll whose message was deleted is closed', async () => {
	const context = await server();
	const {
		channel, client, guild,
	} = context;
	const poll = await createPoll(context);
	channel.messages.fetch = async () => {
		throw Object.assign(new Error('Unknown Message'), { code: 10008 });
	};
	await press(client, makeMember(guild), poll, 0);
	assert.ok((await client.prisma.poll.findUnique({ where: { id: poll.id } })).closedAt);
});

test('votes for another server\'s poll or an option that doesn\'t exist are refused', async () => {
	const context = await server();
	const other = await server();
	const { client } = context;
	const poll = await createPoll(context);
	assert.match(await press(client, makeMember(other.guild), poll, 0), /closed/);
	await assert.rejects(press(client, makeMember(context.guild), poll, 7), /Invalid poll option/);
	assert.equal(await client.prisma.pollVote.count({ where: { pollId: poll.id } }), 0);
	assert.equal((await other.asAdmin('GET', `${other.url}/${poll.id}`)).status, 404);
	assert.equal((await other.asAdmin('POST', `${other.url}/${poll.id}/close`)).status, 404);
	assert.equal((await other.asAdmin('DELETE', `${other.url}/${poll.id}`)).status, 404);
});

test('the dashboard can create, list and close polls, but not for staff without access to it', async () => {
	const context = await server();
	const {
		admin, asAdmin, channel, guild, staff, url,
	} = context;
	const body = {
		anonymous: false,
		channel: channel.id,
		duration: 3600e3,
		maxChoices: 2,
		options: ['Yes', 'No'],
		question: 'Ready?',
	};
	assert.equal((await api.as(staff.id)('POST', url, body)).status, 403);
	assert.equal((await api.as(staff.id)('GET', url)).status, 403);
	const created = await asAdmin('POST', url, body);
	assert.equal(created.status, 200, created.text);
	assert.equal(created.body.createdBy.id, admin.id);
	assert.equal(created.body.channel.name, 'general');
	assert.deepEqual(created.body.options, [{
		label: 'Yes',
		votes: 0,
	}, {
		label: 'No',
		votes: 0,
	}]);
	for (const change of [
		{ anonymous: undefined },
		{ options: ['Yes'] },
		{ options: ['Yes', ' yes '] },
		{ options: Array.from({ length: 11 }, (_, i) => String(i)) },
		{ options: ['Yes', 'x'.repeat(81)] },
		{ maxChoices: 3 },
		{ duration: 5 },
		{ question: ' ' },
		{ results: 'SOMETIMES' },
	]) {
		assert.equal((await asAdmin('POST', url, {
			...body,
			...change,
		})).status, 400, JSON.stringify(change));
	}

	const second = await asAdmin('POST', url, {
		...body,
		anonymous: true,
	});
	const page = await asAdmin('GET', `${url}?limit=1`);
	assert.deepEqual(page.body.polls.map(poll => poll.id), [second.body.id]);
	const next = await asAdmin('GET', `${url}?limit=1&before=${encodeURIComponent(page.body.next)}`);
	assert.deepEqual(next.body.polls.map(poll => poll.id), [created.body.id]);
	assert.equal(next.body.next, null);

	assert.ok((await asAdmin('POST', `${url}/${created.body.id}/close`)).body.closedAt);
	assert.equal((await asAdmin('POST', `${url}/${created.body.id}/close`)).status, 200, 'closing twice is fine');
	assert.ok(guild);
});

test('a server can use its own notice on anonymous polls', async () => {
	const context = await server();
	const {
		asAdmin, channel, client, guild,
	} = context;
	const settings = `/api/admin/guilds/${guild.id}/settings`;
	const anonymous = await createPoll(context, { anonymous: true });
	const named = await createPoll(context);
	const shown = poll => embedText(messageOf(channel, poll));
	const notice = shown(anonymous).split('\n').find(line => line.includes('private record'));
	assert.ok(notice, 'the normal text');

	const { status } = await asAdmin('PATCH', settings, { anonymousPollNotice: ' 🤫 Votes are secret.\n\nQuestions? Ask an admin. ' });
	assert.equal(status, 200);
	await client.tickets.settle();
	assert.match(shown(anonymous), /-# 🤫 Votes are secret\.\n-# Questions\? Ask an admin\./, 'open polls are updated, every line is small');
	assert.doesNotMatch(shown(anonymous), /private record/);
	assert.doesNotMatch(shown(named), /secret/, 'only on anonymous polls');
	const vote = await press(client, makeMember(guild), anonymous, 0);
	assert.match(vote, /Votes are secret/);
	assert.doesNotMatch(await press(client, makeMember(guild), named, 0), /secret/);

	assert.equal((await asAdmin('PATCH', settings, { anonymousPollNotice: 'x'.repeat(501) })).status, 400);
	await asAdmin('PATCH', settings, { anonymousPollNotice: '' });
	await client.tickets.settle();
	assert.ok(shown(anonymous).includes(notice), 'empty brings the normal text back');
	assert.equal(await client.prisma.pollVote.count({ where: { pollId: anonymous.id } }), 1, 'who voted is still kept');
});

test('the log channel can leave polls out', async () => {
	const context = await server({ settings: { logExclude: ['poll'] } });
	await createPoll(context);
	assert.equal(context.logs.sent.length, 0);
});

test('exports have every poll with its voters, and imports never lose a server\'s own polls', async () => {
	const context = await server();
	const {
		admin, client, guild,
	} = context;
	guild.ownerId = admin.id;
	const poll = await createPoll(context, { anonymous: true });
	const voter = makeMember(guild);
	await press(client, voter, poll, 1);

	const lines = [];
	for await (const line of exportPolls(client, guild.id)) lines.push(line);
	assert.equal(lines.length, 1);
	const exported = JSON.parse(lines[0]);
	assert.equal(exported.createdById, context.staff.id);
	assert.deepEqual(exported.votes.map(vote => [vote.userId, vote.option]), [[voter.id, 1]]);

	const importInto = async (target, polls) => {
		const file = zip({
			'settings.json': JSON.stringify({
				categories: [],
				tags: [],
			}),
			'tickets.jsonl': '',
			...(polls && { 'polls.jsonl': polls }),
		});
		const boundary = 'x-polls-test';
		const token = api.app.jwt.sign({
			createdAt: Date.now(),
			expiresAt: Date.now() + 60e3,
			id: target.ownerId,
			scopes: ['applications.commands.permissions.update'],
		});
		const response = await api.app.inject({
			headers: {
				authorization: `Bearer ${token}`,
				'content-type': `multipart/form-data; boundary=${boundary}`,
			},
			method: 'POST',
			payload: Buffer.concat([
				Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="e.zip"\r\nContent-Type: application/zip\r\n\r\n`),
				file,
				Buffer.from(`\r\n--${boundary}--\r\n`),
			]),
			url: `/api/admin/guilds/${target.id}/import`,
		});
		return response.body;
	};

	// an old export (without polls), then an edited one that says the vote never happened
	for (const polls of [undefined, JSON.stringify({
		...exported,
		votes: [],
	})]) {
		assert.match(await importInto(guild, polls), /All data has been imported/);
		assert.deepEqual(await client.prisma.poll.findUnique({ where: { id: poll.id } }), poll);
		assert.deepEqual(await votesOf(client, poll, voter), [1]);
	}

	// into another server, once this one's data is gone
	const other = await server();
	other.guild.ownerId = other.admin.id;
	assert.match(await importInto(other.guild, lines[0].replace('"option":1', '"option":9')), /polls\.jsonl line 1.*Nothing was changed/s);
	await client.prisma.guild.delete({ where: { id: guild.id } });
	assert.match(await importInto(other.guild, lines[0]), /and 1 polls/);
	const moved = await client.prisma.poll.findUnique({ where: { id: poll.id } });
	assert.equal(moved.guildId, other.guild.id);
	assert.ok(moved.closedAt, 'closed, because its channel is in another server');
	assert.equal(moved.createdById, context.staff.id);
	assert.deepEqual(await votesOf(client, poll, voter), [1]);
});
