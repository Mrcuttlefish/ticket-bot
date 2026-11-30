const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	DESTINATIONS, changedDestinations, changedTicketAccess,
} = require('../../src/lib/dashboard-roles');

const saved = {
	logChannel: '111111111111111111',
	logExclude: ['ticket.claim', 'message.update'],
	transcriptChannel: null,
	transcriptDm: false,
	webhookSecret: 'encrypted',
	webhookUrl: 'https://hooks.example.com/tickets',
};

test('fields that aren\'t sent, or are sent unchanged, don\'t count', () => {
	assert.deepEqual(changedDestinations({}, saved), []);
	assert.deepEqual(changedDestinations({ footer: 'Thanks' }, saved), []);
	assert.deepEqual(changedDestinations({
		logChannel: '111111111111111111',
		logExclude: ['message.update', 'ticket.claim'],
		transcriptChannel: null,
		transcriptDm: false,
		webhookSecret: '********',
		// the same URL, written differently
		webhookUrl: 'https://HOOKS.example.com/tickets',
	}, saved), []);
	// a server without settings yet has the defaults
	assert.deepEqual(changedDestinations({
		logChannel: null,
		logExclude: [],
		transcriptChannel: '',
		transcriptDm: false,
		webhookSecret: null,
		webhookUrl: null,
	}, null), []);
});

test('every change counts, including turning something off', () => {
	assert.deepEqual(changedDestinations({ logChannel: '222222222222222222' }, saved), ['logChannel']);
	assert.deepEqual(changedDestinations({ logChannel: null }, saved), ['logChannel']);
	assert.deepEqual(changedDestinations({ logExclude: [] }, saved), ['logExclude']);
	assert.deepEqual(changedDestinations({ transcriptChannel: '222222222222222222' }, saved), ['transcriptChannel']);
	assert.deepEqual(changedDestinations({ transcriptDm: true }, saved), ['transcriptDm']);
	assert.deepEqual(changedDestinations({ webhookSecret: 'new' }, saved), ['webhookSecret']);
	assert.deepEqual(changedDestinations({ webhookSecret: null }, saved), ['webhookSecret'], 'removing it');
	assert.deepEqual(changedDestinations({ webhookSecret: 'new' }, {
		...saved,
		webhookSecret: null,
	}), ['webhookSecret'], 'adding one');
	assert.deepEqual(changedDestinations({ webhookUrl: 'https://attacker.example.com/' }, saved), ['webhookUrl']);
	assert.deepEqual(changedDestinations({ webhookUrl: null }, saved), ['webhookUrl']);
	assert.deepEqual(
		changedDestinations(Object.fromEntries(DESTINATIONS.map(field => [field, field === 'logExclude' ? ['admin'] : 'x'])), {}).sort(),
		[...DESTINATIONS].sort(),
	);
});

const thread = {
	channelType: 'THREAD',
	pingRoleRules: [{
		ping: ['333333333333333333'],
		roles: ['444444444444444444', '555555555555555555'],
	}],
	pingRoles: ['333333333333333333', '999999999999999999'],
	threadParent: '111111111111111111',
};
// 999… was deleted from the server
const hasRole = id => id !== '999999999999999999';

test('ping roles, ping rules, the ticket type and the thread channel: the same values don\'t count', () => {
	assert.deepEqual(changedTicketAccess({ description: 'Changed' }, thread, hasRole), []);
	assert.deepEqual(changedTicketAccess({
		channelType: 'THREAD',
		pingRoleRules: [{
			ping: ['333333333333333333'],
			roles: ['555555555555555555', '444444444444444444'],
		}],
		// checkCategoryRefs has already dropped the deleted role from the update
		pingRoles: ['333333333333333333'],
		threadParent: '111111111111111111',
	}, thread, hasRole), []);
	// a new category with the defaults
	assert.deepEqual(changedTicketAccess({
		channelType: 'CHANNEL',
		pingRoleRules: [],
		pingRoles: [],
		threadParent: null,
	}, null, hasRole), []);
});

test('ping roles, ping rules, the ticket type and the thread channel: every change counts', () => {
	assert.deepEqual(changedTicketAccess({ channelType: 'CHANNEL' }, thread, hasRole), ['channelType']);
	assert.deepEqual(changedTicketAccess({ pingRoleRules: [] }, thread, hasRole), ['pingRoleRules']);
	assert.deepEqual(changedTicketAccess({
		pingRoleRules: [{
			ping: ['333333333333333333', '666666666666666666'],
			roles: ['444444444444444444', '555555555555555555'],
		}],
	}, thread, hasRole), ['pingRoleRules']);
	assert.deepEqual(changedTicketAccess({ pingRoles: ['333333333333333333', '666666666666666666'] }, thread, hasRole), ['pingRoles']);
	assert.deepEqual(changedTicketAccess({ pingRoles: [] }, thread, hasRole), ['pingRoles'], 'removing one');
	assert.deepEqual(changedTicketAccess({ threadParent: '222222222222222222' }, thread, hasRole), ['threadParent']);
	assert.deepEqual(changedTicketAccess({ threadParent: null }, thread, hasRole), ['threadParent']);
	// a new category that pings someone or makes thread tickets
	assert.deepEqual(changedTicketAccess({ pingRoles: ['333333333333333333'] }, null, hasRole), ['pingRoles']);
	assert.deepEqual(changedTicketAccess({
		channelType: 'THREAD',
		threadParent: '111111111111111111',
	}, null, hasRole), ['channelType', 'threadParent']);
});
