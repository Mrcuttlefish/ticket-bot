/**
 * Some proxies and tunnels send requests without a body as chunked. These need a real connection, because
 * `app.inject()` can't send them like that.
 */
const {
	after, test,
} = require('node:test');
const assert = require('node:assert/strict');
const { request } = require('node:http');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const { createTestAPI } = require('../helpers/api');
const {
	makeGuild, makeMember, makeTextChannel,
} = require('../helpers/discord');

const ctx = useTestClient();
let api;

after(() => api?.app.close());

test('closing and deleting a poll work when a proxy sends the empty request as chunked', async () => {
	const { client } = ctx;
	api = await createTestAPI(client);
	await api.app.listen({
		host: '127.0.0.1',
		port: 0,
	});
	const guild = makeGuild(client);
	await seedCategory(client, guild);
	const admin = makeMember(guild, { admin: true });
	const channel = makeTextChannel(guild, { name: 'general' });
	const url = `/api/admin/guilds/${guild.id}/polls`;
	const { body: poll } = await api.as(admin.id)('POST', url, {
		anonymous: true,
		channel: channel.id,
		options: ['Yes', 'No'],
		question: 'Does closing work?',
	});
	assert.ok(poll.id);

	const token = api.app.jwt.sign({
		createdAt: Date.now(),
		expiresAt: Date.now() + 60e3,
		id: admin.id,
		scopes: ['identify', 'guilds', 'applications.commands.permissions.update'],
	});
	const send = (method, path, {
		body = '', headers = {},
	} = {}) => new Promise((resolve, reject) => {
		const req = request({
			headers: {
				'cookie': `token=${token}`,
				'transfer-encoding': 'chunked',
				...headers,
			},
			host: '127.0.0.1',
			method,
			path,
			port: api.app.server.address().port,
		}, res => {
			res.resume();
			res.on('end', () => resolve(res.statusCode));
		});
		req.on('error', reject);
		req.end(body);
	});

	// anything with a body still needs a content type the bot knows, or other sites could send forms
	const close = `${url}/${poll.id}/close`;
	assert.equal(await send('POST', close, { body: 'a=b' }), 415);
	assert.equal(await send('POST', close, {
		body: 'a=b',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
	}), 415);
	assert.equal((await client.prisma.poll.findUnique({ where: { id: poll.id } })).closedAt, null);

	assert.equal(await send('POST', close), 200);
	assert.ok((await client.prisma.poll.findUnique({ where: { id: poll.id } })).closedAt);
	assert.equal(await send('DELETE', `${url}/${poll.id}`), 200);
	assert.ok((await client.prisma.poll.findUnique({ where: { id: poll.id } })).deletedAt);
	await client.tickets.settle();
});
