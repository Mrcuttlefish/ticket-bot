/* eslint-disable no-underscore-dangle */
const { Autocompleter } = require('@eartharoid/dbf');
const emoji = require('node-emoji');
const Keyv = require('keyv');
const TTLMap = require('../lib/ttl-map');
const ms = require('ms');
const { ownedBy } = require('../lib/tickets/anonymous-member');
const { isStaff } = require('../lib/users');
const { includesIgnoreCase } = require('../lib/security');
const { pools } = require('../lib/threads');

const { crypto } = pools;

module.exports = class TicketCompleter extends Autocompleter {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'ticket',
		});

		this.cache = new Keyv({ store: new TTLMap() });
	}

	async getOptions(value, {
		interaction,
		open,
		userId,
	}) {
		/** @type {import("client")} */
		const client = this.client;
		const guildId = interaction.guild.id;
		// their own list has the tickets they opened anonymously, which staff looking up their tickets must not see
		const own = userId === interaction.user.id;
		// without a search, only the first 25 are shown, so the other topics don't have to be decrypted
		const limit = value ? undefined : 25;
		// which of the tickets they can see depends on who is looking
		const cacheKey = [guildId, interaction.user.id, userId, open, limit].join('/');

		let tickets = await this.cache.get(cacheKey);

		if (!tickets) {
			const cmd = client.commands.commands.slash.get('transcript');
			const { locale } = await client.prisma.guild.findUnique({
				select: { locale: true },
				where: { id: guildId },
			});
			tickets = await client.prisma.ticket.findMany({
				include: { category: true },
				where: {
					...(own ? ownedBy(userId) : { createdById: userId }),
					guildId,
					open,
				},
			});

			tickets = await Promise.all(
				tickets
					.filter(ticket => cmd.shouldAllowAccess(interaction, ticket))
					.slice(0, limit)
					.map(async ticket => {
						const getTopic = async () => (await crypto.queue(w => w.decrypt(ticket.topic))).replace(/\n/g, ' ').substring(0, 50);
						const date = new Date(ticket.createdAt).toLocaleString([locale, 'en-GB'], { dateStyle: 'short' });
						const topic = ticket.topic ? '- ' + (await getTopic()) : '';
						const category = emoji.hasEmoji(ticket.category.emoji) ? emoji.get(ticket.category.emoji) + ' ' + ticket.category.name : ticket.category.name;
						ticket._name = `${category} #${ticket.number} (${date}) ${topic}`;
						return ticket;
					}),
			);

			this.cache.set(cacheKey, tickets, ms('1m'));
		}

		const options = value ? tickets.filter(t => includesIgnoreCase(t._name, value)) : tickets;
		return options
			.slice(0, 25)
			.map(t => ({
				name: t._name,
				value: t.id,
			}));
	}

	/**
	 * @param {string} value
	 * @param {*} command
	 * @param {import("discord.js").AutocompleteInteraction} interaction
	 */
	async run(value, command, interaction) {
		const otherMember = await isStaff(interaction.guild, interaction.user.id) && interaction.options.data[1]?.value;
		const userId = otherMember || interaction.user.id;
		await interaction.respond(
			await this.getOptions(value, {
				interaction,
				open: ['add', 'close', 'force-close', 'remove'].includes(command.name),  // false for `new`, `transcript` etc
				userId,
			}),
		);
	}
};
