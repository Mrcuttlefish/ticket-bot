const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, Embed, EmbedBuilder, SectionBuilder, SeparatorBuilder,
	TextDisplayBuilder, ThumbnailBuilder,
} = require('discord.js');
const {
	normaliseComponents, normaliseEmbed, normaliseEmbeds,
} = require('../../src/lib/tickets/archive-content');

// what the archiver saves: JSON.stringify({ embeds: message.embeds.map(embed => ({ ...embed })), components })
const archived = message => JSON.parse(JSON.stringify({
	components: [...message.components],
	embeds: message.embeds.map(embed => ({ ...embed })),
}));

test('embeds saved as discord.js objects ({ data }) are read', () => {
	const embed = new Embed(new EmbedBuilder()
		.setTitle('Welcome')
		.setDescription('Staff will be with you shortly')
		.setColor(0x5865f2)
		.addFields({
			name: 'Topic',
			value: 'Cannot log in',
		})
		.setFooter({ text: 'Discord Tickets' })
		.toJSON());
	const { embeds } = archived({
		components: [],
		embeds: [embed],
	});
	assert.ok(embeds[0].data, 'the archiver keeps the { data } wrapper');
	const [out] = normaliseEmbeds(embeds);
	assert.equal(out.title, 'Welcome');
	assert.equal(out.description, 'Staff will be with you shortly');
	assert.equal(out.color, 0x5865f2);
	assert.deepEqual(out.fields, [{
		inline: false,
		name: 'Topic',
		value: 'Cannot log in',
	}]);
	assert.equal(out.footer.text, 'Discord Tickets');
});

test('flat embeds (older archives, imports) still work and empty ones are dropped', () => {
	assert.equal(normaliseEmbed({ title: 'Flat' }).title, 'Flat');
	assert.deepEqual(normaliseEmbeds([{}, { data: {} }, null, 'x']), []);
});

test('unsafe URLs are dropped', () => {
	const out = normaliseEmbed({
		image: { url: 'javascript:alert(1)' },
		thumbnail: { url: 'https://cdn.discordapp.com/a.png' },
		title: 'x',
		url: 'data:text/html,hi',
	});
	assert.equal(out.image, null);
	assert.equal(out.url, null);
	assert.equal(out.thumbnail, 'https://cdn.discordapp.com/a.png');
});

test('Components V2 messages (e.g. the opening message) keep their text', () => {
	const container = new ContainerBuilder()
		.setAccentColor(0x5865f2)
		.addSectionComponents(new SectionBuilder()
			.addTextDisplayComponents(new TextDisplayBuilder().setContent('## Welcome'))
			.setThumbnailAccessory(new ThumbnailBuilder().setURL('https://cdn.discordapp.com/avatars/1/a.png')))
		.addSeparatorComponents(new SeparatorBuilder())
		.addTextDisplayComponents(new TextDisplayBuilder().setContent('**Topic**\nCannot log in'));
	const row = new ActionRowBuilder().addComponents(
		new ButtonBuilder().setCustomId('{"action":"close"}').setLabel('Close').setStyle(ButtonStyle.Danger)
			.setEmoji('🔒'),
		new ButtonBuilder().setURL('https://example.com').setLabel('Docs').setStyle(ButtonStyle.Link),
	);
	const { components } = archived({
		components: [container, row],
		embeds: [],
	});
	const out = normaliseComponents(components);
	assert.equal(out.length, 2);
	const [c, r] = out;
	assert.equal(c.type, 'container');
	assert.equal(c.accentColor, 0x5865f2);
	assert.equal(c.items[0].type, 'section');
	assert.equal(c.items[0].items[0].content, '## Welcome');
	assert.equal(c.items[0].accessory.type, 'thumbnail');
	assert.equal(c.items[1].type, 'separator');
	assert.equal(c.items[2].content, '**Topic**\nCannot log in');
	assert.equal(r.type, 'row');
	assert.deepEqual(r.items.map(b => b.label), ['Close', 'Docs']);
	assert.equal(r.items[0].emoji.name, '🔒');
	assert.equal(r.items[0].url, null);
	assert.equal(JSON.stringify(r).includes('custom_id'), false, 'custom IDs are not sent to the portal');
	assert.equal(r.items[1].url, 'https://example.com');
});

test('unknown, malformed and deeply nested components are ignored', () => {
	assert.deepEqual(normaliseComponents(null), []);
	assert.deepEqual(normaliseComponents([{ type: 99 }, null, 5, {
		type: 10,
		content: '',
	}]), []);
	let nested = {
		content: 'deep',
		type: 10,
	};
	for (let i = 0; i < 10; i++) {
		nested = {
			components: [nested],
			type: 17,
		};
	}
	assert.deepEqual(normaliseComponents([nested]), []);
});
