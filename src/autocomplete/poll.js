const { Autocompleter } = require('@eartharoid/dbf');
const { includesIgnoreCase } = require('../lib/security');
const { canManagePoll } = require('../lib/polls/access');

module.exports = class PollCompleter extends Autocompleter {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'poll',
		});
	}

	/**
	 * The polls this member can close or delete, newest first
	 * @param {string} value
	 * @param {*} command
	 * @param {import("discord.js").AutocompleteInteraction} interaction
	 */
	async run(value, command, interaction) {
		/** @type {import("client")} */
		const client = this.client;
		const polls = await client.prisma.poll.findMany({
			orderBy: { createdAt: 'desc' },
			take: 200,
			where: {
				deletedAt: null,
				guildId: interaction.guild.id,
				...(interaction.options.getSubcommand() === 'close' && { closedAt: null }),
			},
		});
		await interaction.respond(
			polls
				.filter(poll => canManagePoll(client, interaction.member, poll) && includesIgnoreCase(poll.question, value))
				.slice(0, 25)
				.map(poll => ({
					name: poll.question.slice(0, 100),
					value: poll.id,
				})),
		);
	}
};
