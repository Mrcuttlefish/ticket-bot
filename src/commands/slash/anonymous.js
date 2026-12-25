const { SlashCommand } = require('@eartharoid/dbf');
const {
	ActionRowBuilder,
	ApplicationCommandOptionType,
	MessageFlags,
	ModalBuilder,
	TextInputBuilder,
	TextInputStyle,
} = require('discord.js');
const { sendAnonymousReply } = require('../../lib/tickets/anonymous');
const ExtendedEmbedBuilder = require('../../lib/embed');

/** Staff can reply as the bot ("Staff") in any ticket. The command's own replies are only shown to them. */
module.exports = class AnonymousSlashCommand extends SlashCommand {
	constructor(client, options) {
		const name = 'anonymous';
		super(client, {
			...options,
			description: client.i18n.getMessage(null, `commands.slash.${name}.description`),
			descriptionLocalizations: client.i18n.getAllMessages(`commands.slash.${name}.description`),
			dmPermission: false,
			name,
			nameLocalizations: client.i18n.getAllMessages(`commands.slash.${name}.name`),
			options: [
				{
					maxLength: 2000,
					name: 'message',
					required: false,
					type: ApplicationCommandOptionType.String,
				},
				{
					name: 'file',
					required: false,
					type: ApplicationCommandOptionType.Attachment,
				},
			].map(option => {
				option.descriptionLocalizations = client.i18n.getAllMessages(`commands.slash.${name}.options.${option.name}.description`);
				option.description = option.descriptionLocalizations['en-GB'];
				option.nameLocalizations = client.i18n.getAllMessages(`commands.slash.${name}.options.${option.name}.name`);
				return option;
			}),
		});
	}

	/**
	 * @param {import("discord.js").ChatInputCommandInteraction} interaction
	 */
	async run(interaction) {
		/** @type {import("client")} */
		const client = this.client;
		const content = interaction.options.getString('message', false)?.trim();
		const file = interaction.options.getAttachment('file', false);
		if (content || file) return await reply(client, interaction, content, file);

		// no message: a form, which can hold more than one line
		const ticket = await getTicketFor(client, interaction);
		if (!ticket) return;
		const getMessage = client.i18n.getLocale(ticket.guild.locale);
		await interaction.showModal(
			new ModalBuilder()
				.setCustomId(JSON.stringify({ action: 'anonymous' }))
				.setTitle(getMessage('modals.anonymous.title'))
				.setComponents(
					new ActionRowBuilder().setComponents(
						new TextInputBuilder()
							.setCustomId('message')
							.setLabel(getMessage('modals.anonymous.message'))
							.setStyle(TextInputStyle.Paragraph)
							.setMaxLength(2000)
							.setRequired(true),
					),
				),
		);
	}
};

/**
 * The open ticket in this channel, if the member is staff for its category. Otherwise replies with why not.
 */
async function getTicketFor(client, interaction) {
	const ticket = await client.prisma.ticket.findUnique({
		include: {
			category: true,
			guild: true,
		},
		where: { id: interaction.channel.id },
	});
	let problem = null;
	if (!ticket || ticket.guildId !== interaction.guild.id) problem = 'not_ticket';
	else if (!client.tickets.isCategoryStaff(interaction.member, ticket.category)) problem = 'staff_only';
	else if (!ticket.open) problem = 'ticket_closed';
	if (!problem) return ticket;
	await client.tickets.replyError(interaction, problem === 'not_ticket' ? null : ticket, problem);
	return null;
}

/**
 * Shared with modals/anonymous.js
 */
async function reply(client, interaction, content, file = null) {
	await interaction.deferReply({ flags: MessageFlags.Ephemeral });
	const ticket = await getTicketFor(client, interaction);
	if (!ticket) return;
	await sendAnonymousReply(client, {
		channel: interaction.channel,
		content: content ?? '',
		files: file ? [{
			attachment: file.url,
			name: file.name,
		}] : [],
		member: interaction.member,
		settings: ticket.guild,
		ticket,
	});
	const getMessage = client.i18n.getLocale(ticket.guild.locale);
	await interaction.editReply({
		embeds: [
			new ExtendedEmbedBuilder()
				.setColor(ticket.guild.successColour)
				.setDescription(getMessage('commands.slash.anonymous.sent')),
		],
	});
}

module.exports.reply = reply;
