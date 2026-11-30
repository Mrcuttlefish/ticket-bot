const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	DESTINATIONS, changedDestinations,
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
