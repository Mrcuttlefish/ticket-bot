// Each dashboard role can use only the parts of the settings its permissions open. Every admin route is listed here, so
// a new one has to say who can use it.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	makeGuild, makeMember, makeRole,
} = require('../helpers/discord');
const { createTestAPI } = require('../helpers/api');
const { PERMISSIONS } = require('../../src/lib/dashboard-permissions');

const ctx = useTestClient();
let api;
const getAPI = async () => (api ??= await createTestAPI(ctx.client));
process.env.HTTP_EXTERNAL ??= 'https://tickets.example.com';

const G = '/api/admin/guilds/:guild';
// the permissions that open each route; none means Manage Server (or the owner) only
const ROUTES = {
	[`DELETE ${G}`]: [],
	[`DELETE ${G}/categories/:category`]: ['categories'],
	[`DELETE ${G}/categories/:category/questions/:question`]: ['categories'],
	[`DELETE ${G}/polls/:poll`]: ['polls'],
	[`DELETE ${G}/tags/:tag`]: ['tags'],
	[`GET ${G}`]: PERMISSIONS,
	[`GET ${G}/categories`]: ['categories', 'panels'],
	[`GET ${G}/categories/:category`]: ['categories'],
	[`GET ${G}/data`]: ['general', 'categories', 'panels', 'polls'],
	[`GET ${G}/export`]: [],
	[`GET ${G}/history`]: ['history'],
	[`GET ${G}/polls`]: ['polls'],
	[`GET ${G}/polls/:poll`]: ['polls'],
	[`GET ${G}/problems`]: PERMISSIONS,
	[`GET ${G}/settings`]: ['general', 'categories', 'panels'],
	[`GET ${G}/statistics`]: [],
	[`GET ${G}/tags`]: ['tags', 'categories'],
	[`GET ${G}/tags/:tag`]: ['tags'],
	[`GET ${G}/tickets`]: [],
	[`GET ${G}/tickets/:ticket`]: [],
	[`PATCH ${G}/categories/:category`]: ['categories'],
	[`PATCH ${G}/settings`]: ['general'],
	[`PATCH ${G}/tags/:tag`]: ['tags'],
	[`POST ${G}/categories`]: ['categories'],
	[`POST ${G}/import`]: [],
	[`POST ${G}/panels`]: ['panels'],
	[`POST ${G}/polls`]: ['polls'],
	[`POST ${G}/polls/:poll/close`]: ['polls'],
	[`POST ${G}/tags`]: ['tags'],
};

const setup = async dashboardRoles => {
	const { client } = ctx;
	const guild = makeGuild(client);
	const roles = Object.fromEntries(PERMISSIONS.map(name => [name, makeRole(guild, { name })]));
	const { category } = await seedCategory(client, guild, {
		settings: {
			dashboardRoles: dashboardRoles?.(roles) ?? PERMISSIONS.map(name => ({
				id: roles[name].id,
				permissions: [name],
			})),
			webhookUrl: 'https://hooks.example.com/tickets',
		},
	});
	return {
		category,
		client,
		guild,
		member: (...names) => makeMember(guild, { roles: names.map(name => roles[name].id) }),
		roles,
	};
};

test('every admin route is open to the right permissions only', async () => {
	const {
		app, as,
	} = await getAPI();
	const {
		guild, member,
	} = await setup();

	const { readdirSync } = require('node:fs');
	const { join } = require('node:path');
	const dir = join(__dirname, '../../src/routes/api/admin/guilds/[guild]');
	const found = readdirSync(dir, { recursive: true })
		.map(String)
		.filter(file => file.endsWith('.js'))
		.flatMap(file => {
			const path = `/${file.replace(/\\/g, '/').slice(0, -3)}`.replace(/\[(\w+)\]/g, ':$1').replace(/\/index$/, '');
			return Object.keys(require(join(dir, file))).map(method => `${method.toUpperCase()} ${G}${path}`);
		});
	assert.deepEqual(found.sort(), Object.keys(ROUTES).sort());

	for (const [route, allowed] of Object.entries(ROUTES)) {
		const [method, path] = route.split(' ');
		assert.ok(app.hasRoute({
			method,
			url: path,
		}), route);
		// IDs that don't exist, so that requests that are let in fail harmlessly afterwards
		const url = path.replace(':guild', guild.id).replace(/:\w+/g, '999999');
		for (const permission of PERMISSIONS) {
			// a body that isn't valid, for the same reason
			const res = await as(member(permission).id)(method, url, method === 'GET' || method === 'DELETE' ? undefined : { name: 1 });
			if (allowed.includes(permission)) assert.notEqual(res.status, 403, `${permission} should open ${route}: ${res.text}`);
			else assert.equal(res.status, 403, `${permission} shouldn't open ${route}: ${res.text}`);
		}
	}
});

test('a member with several dashboard roles has all their permissions, and only those', async () => {
	const { as } = await getAPI();
	const {
		guild, member,
	} = await setup();
	const base = `/api/admin/guilds/${guild.id}`;
	const helper = member('tags', 'panels');
	let res = await as(helper.id)('GET', base);
	assert.equal(res.status, 200, res.text);
	assert.deepEqual(res.body.dashboardPermissions, ['panels', 'tags']);
	assert.equal(res.body.viaDashboardRole, true);
	assert.equal((await as(helper.id)('GET', `${base}/tags`)).status, 200);
	assert.equal((await as(helper.id)('PATCH', `${base}/settings`, { footer: 'x' })).status, 403);

	res = await as(makeMember(guild, { admin: true }).id)('GET', base);
	assert.deepEqual(res.body.dashboardPermissions, PERMISSIONS);
	assert.equal(res.body.viaDashboardRole, false);
	assert.equal((await as(makeMember(guild).id)('GET', base)).status, 403);
});

test('losing the role, or its permissions, takes access away straight away', async () => {
	const { as } = await getAPI();
	const {
		client, guild, member, roles,
	} = await setup();
	const url = `/api/admin/guilds/${guild.id}/tags`;
	const helper = member('tags');
	assert.equal((await as(helper.id)('GET', url)).status, 200);
	helper.roles.cache.delete(roles.tags.id);
	assert.equal((await as(helper.id)('GET', url)).status, 403);
	helper.roles.cache.set(roles.tags.id, roles.tags);
	assert.equal((await as(helper.id)('GET', url)).status, 200);
	await client.prisma.guild.update({
		data: {
			dashboardRoles: [{
				id: roles.tags.id,
				permissions: ['history'],
			}],
		},
		where: { id: guild.id },
	});
	assert.equal((await as(helper.id)('GET', url)).status, 403);
});

test('without the general permission, settings don\'t show where tickets go or who has access', async () => {
	const { as } = await getAPI();
	const {
		guild, member,
	} = await setup();
	const url = `/api/admin/guilds/${guild.id}/settings`;
	const hidden = ['dashboardRoles', 'logChannel', 'logExclude', 'transcriptChannel', 'transcriptDm', 'webhookSecret', 'webhookUrl'];
	for (const permission of ['categories', 'panels']) {
		const { body } = await as(member(permission).id)('GET', url);
		for (const field of hidden) assert.ok(!(field in body), `${permission}: ${field}`);
		assert.ok('primaryColour' in body, 'what the pages need is there');
	}
	const { body } = await as(member('general').id)('GET', url);
	for (const field of hidden) assert.ok(field in body, field);

	// nor does the history
	await ctx.client.prisma.auditLog.create({
		data: {
			action: 'update',
			changes: ['footer', 'webhookUrl', 'dashboardRoles'].map(field => ({
				field,
				from: null,
				to: 'x',
			})),
			guild: { connect: { id: guild.id } },
			targetId: guild.id,
			targetType: 'settings',
			userId: member('general').id,
		},
	});
	const seen = async (...names) => (await as(member(...names).id)('GET', `/api/admin/guilds/${guild.id}/history`))
		.body.entries[0].changes.map(({ field }) => field);
	assert.deepEqual(await seen('history'), ['footer']);
	assert.deepEqual(await seen('history', 'general'), ['footer', 'webhookUrl', 'dashboardRoles']);
});

test('servers with the old list of role IDs keep the same access', async () => {
	const { as } = await getAPI();
	const {
		category, client, guild, member, roles,
	} = await setup(all => [all.general.id]);
	const helper = member('general');
	const base = `/api/admin/guilds/${guild.id}`;
	for (const path of ['', '/settings', '/categories', `/categories/${category.id}`, '/tags', '/history', '/problems']) {
		assert.equal((await as(helper.id)('GET', base + path)).status, 200, path);
	}
	assert.equal((await as(helper.id)('PATCH', `${base}/settings`, { footer: 'Thanks' })).status, 200);
	assert.equal((await as(helper.id)('PATCH', `${base}/categories/${category.id}`, { name: 'Renamed' })).status, 200);
	const saved = async () => (await client.prisma.guild.findUnique({ where: { id: guild.id } })).dashboardRoles;
	assert.deepEqual(await saved(), [roles.general.id], 'nothing is rewritten until the roles are changed');
	const { body } = await as(helper.id)('GET', `${base}/settings`);
	assert.deepEqual(body.dashboardRoles, [{
		id: roles.general.id,
		permissions: ['general', 'categories', 'panels', 'tags', 'history'],
	}]);
});

test('dashboard roles can\'t change permissions, their own included', async () => {
	const { as } = await getAPI();
	const {
		client, guild, member, roles,
	} = await setup();
	const url = `/api/admin/guilds/${guild.id}/settings`;
	const helper = member('general');
	const { body: { dashboardRoles } } = await as(helper.id)('GET', url);
	let res = await as(helper.id)('PATCH', url, { dashboardRoles: [...dashboardRoles].reverse() });
	assert.equal(res.status, 200, `the same roles in another order aren't a change: ${res.text}`);
	for (const changed of [
		dashboardRoles.map(role => role.id === roles.general.id ? {
			...role,
			permissions: PERMISSIONS,
		} : role),
		dashboardRoles.map(role => role.id),
		dashboardRoles.slice(1),
		[],
	]) {
		res = await as(helper.id)('PATCH', url, { dashboardRoles: changed });
		assert.equal(res.status, 403, res.text);
	}

	// a role that was deleted from the server isn't sent back, which isn't a change either
	guild.roles.cache.delete(roles.history.id);
	const { body } = await as(helper.id)('GET', url);
	assert.equal(body.dashboardRoles.length, PERMISSIONS.length - 1);
	assert.equal((await as(helper.id)('PATCH', url, { dashboardRoles: body.dashboardRoles })).status, 200);

	// Manage Server can, and the history says what changed in words
	const admin = makeMember(guild, { admin: true });
	res = await as(admin.id)('PATCH', url, {
		dashboardRoles: [{
			id: roles.tags.id,
			permissions: ['tags', 'panels'],
		}],
	});
	assert.equal(res.status, 200, res.text);
	assert.deepEqual(res.body.dashboardRoles, [{
		id: roles.tags.id,
		permissions: ['panels', 'tags'],
	}]);
	await ctx.client.tickets.settled?.();
	let entry;
	for (let i = 0; i < 50 && !entry; i++) {
		entry = (await client.prisma.auditLog.findMany({ where: { guildId: guild.id } }))
			.flatMap(({ changes }) => changes ?? [])
			.find(({
				field, to,
			}) => field === 'dashboardRoles' && to.includes('panels, tags'));
		if (!entry) await new Promise(resolve => setTimeout(resolve, 20));
	}
	assert.equal(entry?.to, JSON.stringify([`tags (${roles.tags.id}): panels, tags`]));
	res = await as(admin.id)('PATCH', url, {
		dashboardRoles: [{
			id: roles.tags.id,
			permissions: [],
		}],
	});
	assert.equal(res.status, 400, 'a role needs at least one permission');
});

test('the server page says who can open the settings', async () => {
	const { as } = await getAPI();
	const {
		guild, member,
	} = await setup();
	const url = `/api/guilds/${guild.id}`;
	assert.equal((await as(member('tags').id)('GET', url)).body.canOpenSettings, true);
	assert.equal((await as(makeMember(guild, { admin: true }).id)('GET', url)).body.canOpenSettings, true);
	assert.equal((await as(makeMember(guild).id)('GET', url)).body.canOpenSettings, false);
});
