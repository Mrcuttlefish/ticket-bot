const { Button } = require('@eartharoid/dbf');
const ExtendedEmbedBuilder = require('../lib/embed');
const { isStaff } = require('../lib/users');
const { actorMention } = require('../lib/tickets/anonymous');
const { notifyMember } = require('../lib/tickets/anonymous-member');
const { MessageFlags } = require('discord.js');

module.exports = class CloseButton extends Button {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'close',
		});
	}

	/**
	 * @param {*} id
	 * @param {import("discord.js").ButtonInteraction} interaction
	 */
	async run(id, interaction) {
		// the creator's answer to a close request isn't limited, only the close button itself (in beforeRequestClose)
		/** @type {import("client")} */
		const client = this.client;

		if (id.accepted === undefined) {
			// the close button on the opening message, the same as using /close
			await client.tickets.beforeRequestClose(interaction);
		} else {
			const ticket = await client.tickets.getTicket(interaction.channel.id, true); // true to override cache and load new feedback
			if (!ticket) return await client.tickets.replyError(interaction, null, 'not_ticket');
			if (!ticket.open) return await client.tickets.replyClosed(interaction, ticket);
			const getMessage = client.i18n.getLocale(ticket.guild.locale);
			const staff = await isStaff(interaction.guild, interaction.user.id);

			if (id.expect === 'staff' && !staff) {
				return await interaction.reply({
					embeds: [
						new ExtendedEmbedBuilder()
							.setColor(ticket.guild.errorColour)
							.setDescription(getMessage('ticket.close.wait_for_staff')),
					],
					flags: MessageFlags.Ephemeral,
				});
			} else if (id.expect === 'user' && interaction.user.id !== ticket.createdById) {
				return await interaction.reply({
					embeds: [
						new ExtendedEmbedBuilder()
							.setColor(ticket.guild.errorColour)
							.setDescription(getMessage('ticket.close.wait_for_user')),
					],
					flags: MessageFlags.Ephemeral,
				});
			} else {
				if (id.accepted) {
					if (
						ticket.createdById === interaction.user.id &&
						ticket.category.enableFeedback &&
						!ticket.feedback
					) {
						return await interaction.showModal(client.tickets.buildFeedbackModal(ticket.guild.locale, { next: 'acceptClose' }));
					} else {
						await interaction.deferReply();
						await client.tickets.acceptClose(interaction);
					}
				} else {
					try {
						await interaction.update({
							components: [],
							embeds: [
								new ExtendedEmbedBuilder({
									iconURL: interaction.guild.iconURL(),
									text: ticket.guild.footer,
								})
									.setColor(ticket.guild.errorColour)
									.setDescription(getMessage('ticket.close.rejected', { user: actorMention(ticket, interaction.user.id, getMessage) }))
									.setFooter({ text: null }),
							],
						});

					} finally { // this should run regardless of whatever happens above
						client.log.info.tickets(`${interaction.user.tag} rejected a request to close ticket ${ticket.id}`);
						client.tickets.$stale.delete(ticket.id);
						// rejecting a close request counts as activity, so the stale check doesn't immediately close it
						await client.prisma.ticket.update({
							data: { lastMessageAt: new Date() },
							where: { id: ticket.id },
						}).catch(client.log.error);
						// if it was their own request
						if (id.expect === 'staff') {
							await notifyMember(client, ticket, {
								embeds: [
									new ExtendedEmbedBuilder()
										.setColor(ticket.guild.errorColour)
										.setDescription(getMessage('dm.anonymous.close_rejected')),
								],
							});
						}
					}
				}
			}
		}
	}
};
