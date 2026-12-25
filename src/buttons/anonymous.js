const { Button } = require('@eartharoid/dbf');
const { MessageFlags } = require('discord.js');
const ExtendedEmbedBuilder = require('../lib/embed');
const { buttonDenied } = require('../lib/buttons');
const { requestClose } = require('../lib/tickets/anonymous-member');

/** The buttons in the DMs of a member with an anonymous ticket (see lib/tickets/anonymous-member.js) */
module.exports = class AnonymousButton extends Button {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'anonymous',
		});
	}

	/**
	 * @param {{ do: 'accept' | 'close' | 'reject', ticket: string }} id
	 * @param {import("discord.js").ButtonInteraction} interaction
	 */
	async run(id, interaction) {
		/** @type {import("client")} */
		const client = this.client;
		const ticket = await client.tickets.getTicket(id.ticket, true); // true to load new feedback
		const getMessage = client.i18n.getLocale(ticket?.guild.locale);
		const say = (key, colour) => ({
			embeds: [
				new ExtendedEmbedBuilder()
					.setColor(colour)
					.setDescription(getMessage(`dm.anonymous.${key}`)),
			],
		});

		// button IDs can't be trusted
		if (!ticket?.open || ticket.anonymousCreatorId !== interaction.user.id) {
			return await interaction.reply({
				...say('closed', ticket?.guild.errorColour ?? 'Red'),
				flags: MessageFlags.Ephemeral,
			});
		}

		if (id.do === 'reject') {
			const channel = client.channels.cache.get(ticket.id);
			await interaction.update({ components: [] });
			client.tickets.$stale.delete(ticket.id);
			// rejecting a close request counts as activity, so the stale check doesn't immediately close it
			await client.prisma.ticket.update({
				data: { lastMessageAt: new Date() },
				where: { id: ticket.id },
			});
			await channel?.send({
				embeds: [
					new ExtendedEmbedBuilder()
						.setColor(ticket.guild.errorColour)
						.setDescription(getMessage('ticket.close.rejected', { user: getMessage('ticket.anonymous.member') })),
				],
			});
			return;
		}

		// the close button's role limits cover this too, but not the answer to a close request (see buttons/close.js)
		const guild = client.guilds.cache.get(ticket.guildId);
		if (id.do === 'close' && await buttonDenied(client, interaction, 'close', { guild })) return;

		if (ticket.category?.enableFeedback && !ticket.feedback) {
			return await interaction.showModal(client.tickets.buildFeedbackModal(ticket.guild.locale, {
				action: 'anonymousFeedback',
				do: id.do,
				ticket: ticket.id,
			}));
		}
		await finishClose(client, interaction, ticket, id.do, say);
	}
};

/** Close the ticket, or ask staff to. Shared with modals/anonymous-feedback.js */
async function finishClose(client, interaction, ticket, action, say) {
	await interaction.deferReply();
	if (action === 'accept') {
		const request = client.tickets.$stale.get(ticket.id);
		// the request may have been cancelled by a reply since
		if (!request) return await interaction.editReply(say('no_request', ticket.guild.errorColour));
		await client.tickets.finallyClose(ticket.id, request);
		return await interaction.editReply(say('done', ticket.guild.successColour));
	}
	const closed = await requestClose(client, ticket);
	await interaction.editReply(say(closed ? 'done' : 'requested', ticket.guild.successColour));
}

module.exports.finishClose = finishClose;
