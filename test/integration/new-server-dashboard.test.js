// The dashboard's first visit to a server sends several requests at once, before the server has a row in the database.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { useTestClient } = require('../helpers/client');
const { findOrCreateGuild } = require('../../src/lib/guild-settings');

const ctx = useTestClient();

test('requests at the same time can all add a new server', async () => {
	const id = '451745464480432200';
	const results = await Promise.all(Array.from({ length: 5 }, () => findOrCreateGuild(ctx.client, id)));
	for (const settings of results) assert.equal(settings.id, id);
	assert.equal(await ctx.client.prisma.guild.count({ where: { id } }), 1);
});

test('other database errors are not hidden', async () => {
	const failure = Object.assign(new Error('no connection'), { code: 'P1001' });
	const client = {
		prisma: {
			guild: {
				create: () => Promise.reject(failure),
				findUnique: async () => null,
			},
		},
	};
	await assert.rejects(findOrCreateGuild(client, '1'), failure);
});
