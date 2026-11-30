// Dashboard roles and thread tickets (Aidan's follow-up decision on the second review): in a thread ticket, a role
// mention adds the role's members who can see the channel, so ping roles work like staff roles there, and members with
// Manage Threads in the thread channel see every ticket in it. Only Manage Server can change those settings.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	makeGuild, makeMember, makeRole, makeTextChannel,
} = require('../helpers/discord');
const { createTestAPI } = require('../helpers/api');
const { TICKET_ACCESS_REFUSED } = require('../../src/lib/dashboard-roles');

const ctx = useTestClient();
let api;
const getAPI = async () => (api ??= await createTestAPI(ctx.client));
process.env.HTTP_EXTERNAL ??= 'https://tickets.example.com';

const FIELDS = ['channelType', 'pingRoleRules', 'pingRoles', 'threadParent'];

test('dashboard roles can\'t change who thread tickets add, or where tickets are created', async () => {
	const { as } = await getAPI();
	const { client } = ctx;
	const guild = makeGuild(client);
	const dashboardRole = makeRole(guild, { name: 'dashboard' });
	const helpers = makeRole(guild, { name: 'helpers' });
	const parent = makeTextChannel(guild, { name: 'support' });
	const other = makeTextChannel(guild, { name: 'other' });
	const deletedRole = '999999999999999999'; // not in the server any more
	const { category } = await seedCategory(client, guild, {
		channelType: 'THREAD',
		pingRoleRules: [{
			ping: [helpers.id],
			roles: [helpers.id],
		}],
		pingRoles: [helpers.id, deletedRole],
		settings: { dashboardRoles: [dashboardRole.id] },
		threadParent: parent.id,
	});
	const admin = makeMember(guild, { admin: true });
	const helper = makeMember(guild, { roles: [dashboardRole.id] });
	const base = `/api/admin/guilds/${guild.id}/categories`;
	const url = `${base}/${category.id}`;
	// creating a category looks up the user who made it
	client.users ??= { fetch: async id => guild.members.cache.get(id).user };
	const saved = () => client.prisma.category.findUnique({ where: { id: category.id } });

	// the dashboard sends the whole category when it saves: the same values are fine (a deleted role doesn't count)
	let res = await as(helper.id)('PATCH', url, {
		channelType: 'THREAD',
		description: 'Changed',
		pingRoleRules: [{
			ping: [helpers.id],
			roles: [helpers.id],
		}],
		pingRoles: [helpers.id, deletedRole],
		threadParent: parent.id,
	});
	assert.equal(res.status, 200, res.text);
	const before = await saved();
	assert.equal(before.description, 'Changed');

	const changes = {
		channelType: ['CHANNEL'],
		pingRoleRules: [[], [{
			ping: [helpers.id, dashboardRole.id],
			roles: [helpers.id],
		}]],
		pingRoles: [[helpers.id, dashboardRole.id], []],
		threadParent: [other.id],
	};
	for (const [field, values] of Object.entries(changes)) {
		for (const value of values) {
			res = await as(helper.id)('PATCH', url, {
				description: 'Refused',
				[field]: value,
			});
			assert.equal(res.status, 403, `${field}: ${JSON.stringify(value)}: ${res.text}`);
			assert.equal(res.body.message, TICKET_ACCESS_REFUSED);
		}
	}
	const after = await saved();
	for (const field of [...FIELDS, 'description']) assert.deepEqual(after[field], before[field], field);

	// a new category from a dashboard role makes channel tickets and pings no one
	const fresh = {
		description: 'New',
		emoji: '🎫',
		name: 'New',
		openingMessage: 'Hello',
		staffRoles: [],
	};
	res = await as(helper.id)('POST', base, {
		...fresh,
		pingRoles: [dashboardRole.id],
	});
	assert.equal(res.status, 403, res.text);
	assert.equal(res.body.message, TICKET_ACCESS_REFUSED);
	res = await as(helper.id)('POST', base, {
		...fresh,
		channelType: 'THREAD',
		threadParent: parent.id,
	});
	assert.equal(res.status, 403, res.text);
	res = await as(helper.id)('POST', base, fresh);
	assert.equal(res.status, 200, res.text);

	// Manage Server still can
	res = await as(admin.id)('PATCH', url, {
		pingRoles: [dashboardRole.id],
		threadParent: other.id,
	});
	assert.equal(res.status, 200, res.text);
	const changed = await saved();
	assert.deepEqual(changed.pingRoles, [dashboardRole.id]);
	assert.equal(changed.threadParent, other.id);
});
