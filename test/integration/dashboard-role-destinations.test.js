// Aidan's decision D1 on the second review: only Manage Server can change where transcripts, logs and webhook events
// go. With a dashboard role (settings only), pointing one at a channel or server you read would send you every ticket.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	seedCategory, useTestClient,
} = require('../helpers/client');
const {
	makeGuild, makeMember, makeRole, makeTextChannel,
} = require('../helpers/discord');
const { createTestAPI } = require('../helpers/api');

const ctx = useTestClient();
let api;
const getAPI = async () => (api ??= await createTestAPI(ctx.client));
process.env.HTTP_EXTERNAL ??= 'https://tickets.example.com';

const REFUSED = 'You need the Manage Server permission to change where transcripts, logs and webhook events go.';
const FIELDS = ['logChannel', 'logExclude', 'transcriptChannel', 'transcriptDm', 'webhookSecret', 'webhookUrl'];

test('dashboard roles can\'t change where transcripts, logs and webhook events go', async () => {
	const { as } = await getAPI();
	const { client } = ctx;
	const guild = makeGuild(client);
	const dashboardRole = makeRole(guild, { name: 'dashboard' });
	await seedCategory(client, guild, { settings: { dashboardRoles: [dashboardRole.id] } });
	const logs = makeTextChannel(guild, { name: 'logs' });
	const elsewhere = makeTextChannel(guild, { name: 'elsewhere' });
	const admin = makeMember(guild, { admin: true });
	const helper = makeMember(guild, { roles: [dashboardRole.id] });
	const url = `/api/admin/guilds/${guild.id}/settings`;
	const saved = () => client.prisma.guild.findUnique({ where: { id: guild.id } });

	const destinations = {
		logChannel: logs.id,
		logExclude: ['ticket.claim', 'message.update'],
		transcriptChannel: logs.id,
		transcriptDm: true,
		webhookSecret: 'shh',
		webhookUrl: 'https://hooks.example.com/tickets',
	};
	let res = await as(admin.id)('PATCH', url, destinations);
	assert.equal(res.status, 200, res.text);

	// they can still see them (the dashboard shows them read-only), but not the secret
	res = await as(helper.id)('GET', url);
	assert.equal(res.status, 200, res.text);
	assert.equal(res.body.logChannel, logs.id);
	assert.equal(res.body.webhookUrl, 'https://hooks.example.com/tickets');
	assert.equal(res.body.webhookSecret, '********');

	// the dashboard sends every setting when it saves: the same values (in any order, with the secret's mask) are fine
	res = await as(helper.id)('PATCH', url, {
		...destinations,
		footer: 'Thanks',
		logExclude: ['message.update', 'ticket.claim', 'ticket.claim'],
		webhookSecret: '********',
	});
	assert.equal(res.status, 200, res.text);
	const before = await saved();
	assert.equal(before.footer, 'Thanks', 'other settings still save');

	// any change is refused, including turning one off, and nothing else in the request is saved
	const changes = {
		logChannel: [elsewhere.id, null],
		logExclude: [[], ['ticket.claim']],
		transcriptChannel: [elsewhere.id, null],
		transcriptDm: [false],
		webhookSecret: ['a new secret', null, ''],
		webhookUrl: ['https://attacker.example.com/hook', null],
	};
	for (const [field, values] of Object.entries(changes)) {
		for (const value of values) {
			res = await as(helper.id)('PATCH', url, {
				[field]: value,
				footer: 'Changed',
			});
			assert.equal(res.status, 403, `${field}: ${JSON.stringify(value)}: ${res.text}`);
			assert.equal(res.body.message, REFUSED);
		}
	}
	const after = await saved();
	for (const field of [...FIELDS, 'footer']) assert.deepEqual(after[field], before[field], field);

	// Manage Server still can, and then the new values are the ones a dashboard role has to send back
	res = await as(admin.id)('PATCH', url, {
		logChannel: elsewhere.id,
		transcriptDm: false,
		webhookSecret: null,
		webhookUrl: null,
	});
	assert.equal(res.status, 200, res.text);
	assert.equal((await as(helper.id)('PATCH', url, { logChannel: logs.id })).status, 403, 'no changing it back');
	res = await as(helper.id)('PATCH', url, {
		logChannel: elsewhere.id,
		transcriptDm: false,
		webhookSecret: null,
		webhookUrl: null,
	});
	assert.equal(res.status, 200, res.text);
});

test('a server without saved settings yet: only changes from the defaults are refused', async () => {
	const { as } = await getAPI();
	const { client } = ctx;
	const guild = makeGuild(client);
	const dashboardRole = makeRole(guild, { name: 'dashboard' });
	await seedCategory(client, guild, { settings: { dashboardRoles: [dashboardRole.id] } });
	const channel = makeTextChannel(guild, { name: 'transcripts' });
	const helper = makeMember(guild, { roles: [dashboardRole.id] });
	const url = `/api/admin/guilds/${guild.id}/settings`;

	// the defaults: no log or transcript channel, no transcript DMs, nothing left out of the log and no webhook
	let res = await as(helper.id)('PATCH', url, {
		logChannel: null,
		logExclude: [],
		transcriptChannel: null,
		transcriptDm: false,
		webhookSecret: null,
		webhookUrl: null,
	});
	assert.equal(res.status, 200, res.text);
	res = await as(helper.id)('PATCH', url, { transcriptChannel: channel.id });
	assert.equal(res.status, 403, res.text);
	assert.equal(res.body.message, REFUSED);
});
