const { Button } = require('@eartharoid/dbf');
const { MessageFlags } = require('discord.js');
const ExtendedEmbedBuilder = require('../lib/embed');

const MAX_SHOWN = 40; // 10 fields of up to 1024 characters; a mention is up to 23

module.exports = class PollVotersButton extends Button {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'poll-voters',
		});
	}

	/**
	 * See who voted for what in a named poll
	 * @param {{ poll: string }} id
	 * @param {import("discord.js").ButtonInteraction} interaction
	 */
	async run(id, interaction) {
		/** @type {import("client")} */
		const client = this.client;

		await interaction.deferReply({ flags: MessageFlags.Ephemeral });
		const settings = await client.prisma.guild.findUnique({
			select: {
				errorColour: true,
				locale: true,
				primaryColour: true,
			},
			where: { id: interaction.guild.id },
		});
		const getMessage = client.i18n.getLocale(settings.locale);
		const poll = await client.polls.get(interaction.guild.id, id.poll);
		const voters = poll && await client.polls.voters(poll);

		if (!voters) {
			return await interaction.editReply({
				embeds: [
					new ExtendedEmbedBuilder()
						.setColor(settings.errorColour)
						.setTitle(getMessage('poll.voters.unavailable')),
				],
			});
		}

		// embeds can have up to 6000 characters, so fewer voters are shown for each option if there are many options
		const limit = Math.min(MAX_SHOWN, Math.floor(180 / poll.options.length));
		await interaction.editReply({
			allowedMentions: { parse: [] },
			embeds: [
				new ExtendedEmbedBuilder()
					.setColor(settings.primaryColour)
					.setTitle(`👥 ${poll.question}`)
					.setFields(poll.options.map((option, i) => {
						const more = voters[i].length - limit;
						return {
							name: `${option} (${voters[i].length})`,
							value: voters[i].length
								? voters[i].slice(0, limit).map(userId => `<@${userId}>`).join(' ') + (more > 0 ? ` ${getMessage('poll.voters.more', { count: more })}` : '')
								: getMessage('poll.voters.none'),
						};
					})),
			],
		});
	}
};
