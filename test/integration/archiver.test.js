/** Archiving only writes a role, user or channel when it's new to the ticket's archive, or has changed. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	makeGuild, makeInteraction, makeMember, makeMessage, makeRole,
} = require('../helpers/discord');
const { decrypt } = require('../../src/lib/crypto');

const ctx = useTestClient();

async function openTicket() {
	const { client } = ctx;
	const guild = makeGuild(client);
	const { category } = await seedCategory(client, guild);
	const creator = makeMember(guild);
	await client.tickets.create({
		categoryId: category.id,
		interaction: makeInteraction({ member: creator }),
	});
	await client.tickets.settle();
	const [channel] = guild.created;
	const save = (member, content) => {
		const message = makeMessage(channel, {
			author: member.user,
			content,
			member,
		});
		return client.tickets.archiver.saveMessage(channel.id, message);
	};
	return {
		channel,
		client,
		creator,
		guild,
		save,
	};
}

test('a member\'s second message only writes the message', async () => {
	const {
		channel, client, creator, save,
	} = await openTicket();
	const first = await save(creator, 'one');
	assert.equal(first.length, 2, 'user and message (the opening message already archived @everyone)');
	const second = await save(creator, 'two');
	assert.equal(second.length, 1, 'only the message');
	const messages = await client.prisma.archivedMessage.findMany({
		include: { author: true },
		where: {
			authorId: creator.id,
			ticketId: channel.id,
		},
	});
	assert.deepEqual(messages.map(m => JSON.parse(decrypt(m.content)).content).sort(), ['one', 'two']);
	assert.equal(decrypt(messages[0].author.username), creator.user.username);
});

test('a new name or role is archived', async () => {
	const {
		channel, client, creator, guild, save,
	} = await openTicket();
	await save(creator, 'one');
	creator.displayName = 'Someone new';
	const role = makeRole(guild, { name: 'VIP' });
	creator.roles.hoist = role;
	assert.equal((await save(creator, 'two')).length, 3);
	const user = await client.prisma.archivedUser.findUnique({
		include: { role: true },
		where: {
			ticketId_userId: {
				ticketId: channel.id,
				userId: creator.id,
			},
		},
	});
	assert.equal(decrypt(user.displayName), 'Someone new');
	assert.equal(user.role.name, 'VIP');
});

test('messages are still archived if the remembered rows were deleted', async () => {
	const {
		channel, client, creator, save,
	} = await openTicket();
	await save(creator, 'one');
	// e.g. another import, or changes made straight in the database
	await client.prisma.archivedUser.deleteMany({ where: { ticketId: channel.id } });
	await client.prisma.archivedRole.deleteMany({ where: { ticketId: channel.id } });
	assert.ok(await save(creator, 'two'));
	const messages = await client.prisma.archivedMessage.findMany({ where: { ticketId: channel.id } });
	assert.deepEqual(messages.map(m => JSON.parse(decrypt(m.content)).content), ['two']);
});

test('messages for a deleted ticket are dropped', async () => {
	const {
		channel, client, creator, save,
	} = await openTicket();
	await save(creator, 'one');
	await client.prisma.ticket.delete({ where: { id: channel.id } });
	assert.equal(await save(creator, 'two'), false);
});

test('the author\'s row is kept after they leave the server', async () => {
	const {
		channel, client, creator, guild, save,
	} = await openTicket();
	await save(creator, 'one');
	guild.members.cache.delete(creator.id);
	const message = makeMessage(channel, {
		author: creator.user,
		content: 'two',
	});
	message.member = null;
	assert.equal((await client.tickets.archiver.saveMessage(channel.id, message)).length, 1, 'only the message');
	const user = await client.prisma.archivedUser.findUnique({
		where: {
			ticketId_userId: {
				ticketId: channel.id,
				userId: creator.id,
			},
		},
	});
	assert.equal(decrypt(user.displayName), creator.displayName);
});
