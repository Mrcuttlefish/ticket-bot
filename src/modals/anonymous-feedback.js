const { Modal } = require('@eartharoid/dbf');
const { MessageFlags } = require('discord.js');
const ExtendedEmbedBuilder = require('../lib/embed');
const { finishClose } = require('../buttons/anonymous');
const { pools } = require('../lib/threads');

const { crypto } = pools;

/** Feedback from an anonymous member, sent from their DMs. It's saved without their ID. */
module.exports = class AnonymousFeedbackModal extends Modal {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'anonymousFeedback',
		});
	}

	/**
	 * @param {{ do: string, ticket: string }} id
	 * @param {import("discord.js").ModalSubmitInteraction} interaction
	 */
	async run(id, interaction) {
		/** @type {import("client")} */
		const client = this.client;
		const ticket = await client.tickets.getTicket(id.ticket, true);
		const getMessage = client.i18n.getLocale(ticket?.guild.locale);
		const say = (key, colour) => ({
			embeds: [
				new ExtendedEmbedBuilder()
					.setColor(colour)
					.setDescription(getMessage(`dm.anonymous.${key}`)),
			],
		});
		if (!ticket?.open || ticket.anonymousCreatorId !== interaction.user.id) {
			return await interaction.reply({
				...say('closed', ticket?.guild.errorColour ?? 'Red'),
				flags: MessageFlags.Ephemeral,
			});
		}

		const comment = interaction.fields.getTextInputValue('comment');
		const rating = Math.min(Math.max(parseInt(interaction.fields.getTextInputValue('rating')) || 1, 1), 5);
		const data = {
			comment: comment?.length > 0 ? await crypto.queue(w => w.encrypt(comment)) : null,
			guild: { connect: { id: ticket.guildId } },
			rating,
		};
		await client.prisma.ticket.update({
			data: {
				feedback: {
					upsert: {
						create: data,
						update: data,
					},
				},
			},
			where: { id: ticket.id },
		});
		await finishClose(client, interaction, ticket, id.do, say);
	}
};
