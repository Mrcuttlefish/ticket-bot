const { Button } = require('@eartharoid/dbf');
const { MessageFlags } = require('discord.js');
const ExtendedEmbedBuilder = require('../lib/embed');
const { anonymousNotice } = require('../lib/polls/message');

module.exports = class PollButton extends Button {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'poll',
		});
	}

	/**
	 * Vote in a poll
	 * @param {{ option: number, poll: string }} id
	 * @param {import("discord.js").ButtonInteraction} interaction
	 */
	async run(id, interaction) {
		/** @type {import("client")} */
		const client = this.client;

		await interaction.deferReply({ flags: MessageFlags.Ephemeral });
		const settings = await client.prisma.guild.findUnique({
			select: {
				anonymousPollNotice: true,
				errorColour: true,
				locale: true,
				successColour: true,
			},
			where: { id: interaction.guild.id },
		});
		const getMessage = client.i18n.getLocale(settings.locale);
		const {
			choices, poll, status,
		} = await client.polls.vote({
			guildId: interaction.guild.id,
			option: id.option,
			pollId: id.poll,
			user: interaction.user,
		});

		if (status === 'closed') {
			return await interaction.editReply({
				embeds: [
					new ExtendedEmbedBuilder()
						.setColor(settings.errorColour)
						.setTitle(getMessage('poll.vote.closed.title'))
						.setDescription(getMessage('poll.vote.closed.description')),
				],
			});
		}

		const list = choices.map(i => `- ${poll.options[i]}`).join('\n');
		if (status === 'full') {
			return await interaction.editReply({
				embeds: [
					new ExtendedEmbedBuilder()
						.setColor(settings.errorColour)
						.setTitle(getMessage('poll.vote.full.title', { max: poll.maxChoices }))
						.setDescription(`${getMessage('poll.vote.full.description')}\n${list}`),
				],
			});
		}

		const privacy = poll.anonymous
			? anonymousNotice(settings, getMessage, 'vote')
			: getMessage('poll.vote.named');
		await interaction.editReply({
			embeds: [
				new ExtendedEmbedBuilder()
					.setColor(settings.successColour)
					.setTitle(getMessage(`poll.vote.${choices.length ? 'saved' : 'removed'}.title`))
					.setDescription(choices.length
						? `${list}\n\n${getMessage('poll.vote.saved.description')}\n${privacy}`
						: getMessage('poll.vote.removed.description')),
			],
		});
	}
};
