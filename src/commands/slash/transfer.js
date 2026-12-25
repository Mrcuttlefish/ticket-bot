const { SlashCommand } = require('@eartharoid/dbf');
const {
	ApplicationCommandOptionType,
	EmbedBuilder,
} = require('discord.js');
const {
	grantAccess, isThreadTicket,
} = require('../../lib/tickets/access');
const {
	actorMention, actorTag,
} = require('../../lib/tickets/anonymous');
const ExtendedEmbedBuilder = require('../../lib/embed');
const { isStaff } = require('../../lib/users');
const {
	formatChannelName, formatChannelTopic,
} = require('../../lib/tickets/placeholders');
const { pools } = require('../../lib/threads');

const { crypto } = pools;

module.exports = class TransferSlashCommand extends SlashCommand {
	constructor(client, options) {
		const name = 'transfer';
		super(client, {
			...options,
			description: client.i18n.getMessage(null, `commands.slash.${name}.description`),
			descriptionLocalizations: client.i18n.getAllMessages(`commands.slash.${name}.description`),
			dmPermission: false,
			name,
			nameLocalizations: client.i18n.getAllMessages(`commands.slash.${name}.name`),
			options: [
				{
					name: 'member',
					required: true,
					type: ApplicationCommandOptionType.User,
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

		await interaction.deferReply();

		const member = interaction.options.getMember('member', true);

		const ticket = await client.prisma.ticket.findUnique({
			include: {
				category: true,
				guild: true,
			},
			where: { id: interaction.channel.id },
		});

		if (!ticket) {
			const settings = await client.prisma.guild.findUnique({ where: { id: interaction.guild.id } });
			const getMessage = client.i18n.getLocale(settings.locale);
			return await interaction.editReply({
				embeds: [
					new ExtendedEmbedBuilder({
						iconURL: interaction.guild.iconURL(),
						text: settings.footer,
					})
						.setColor(settings.errorColour)
						.setTitle(getMessage('misc.not_ticket.title'))
						.setDescription(getMessage('misc.not_ticket.description')),
				],
			});
		}

		if (!ticket.open) return await client.tickets.replyClosed(interaction, ticket);

		// the new owner would be named in the ticket, and the member who opened it would lose it without being told
		if (ticket.anonymousCreatorId) return await client.tickets.replyError(interaction, ticket, 'anonymous_ticket');

		const from = ticket.createdById;

		// only staff or the ticket's current owner can transfer it
		if (from !== interaction.user.id && !(await isStaff(interaction.guild, interaction.user.id))) {
			return await interaction.editReply({
				embeds: [
					new ExtendedEmbedBuilder({
						iconURL: interaction.guild.iconURL(),
						text: ticket.guild.footer,
					})
						.setColor(ticket.guild.errorColour)
						.setTitle(client.i18n.getMessage(ticket.guild.locale, 'commands.slash.transfer.not_staff.title'))
						.setDescription(client.i18n.getMessage(ticket.guild.locale, 'commands.slash.transfer.not_staff.description')),
				],
			});
		}

		if (!member || member.user.bot) {
			return await interaction.editReply({
				embeds: [
					new ExtendedEmbedBuilder({
						iconURL: interaction.guild.iconURL(),
						text: ticket.guild.footer,
					})
						.setColor(ticket.guild.errorColour)
						.setTitle(client.i18n.getMessage(ticket.guild.locale, 'commands.slash.transfer.invalid_member.title'))
						.setDescription(client.i18n.getMessage(ticket.guild.locale, 'commands.slash.transfer.invalid_member.description')),
				],
			});
		}

		const channelName = formatChannelName(ticket.category.channelName, {
			displayName: member.displayName,
			number: ticket.number,
			username: member.user.username,
		});

		await Promise.all([
			client.prisma.ticket.update({
				data: {
					createdBy: {
						connectOrCreate: {
							create: { id: member.id },
							where: { id: member.id },
						},
					},
				},
				where: { id: interaction.channel.id },
			}),
			interaction.channel.edit({
				name: channelName,
				// threads don't have topics
				...(!isThreadTicket(interaction.channel) && {
					topic: formatChannelTopic(
						client.config.tickets?.channelTopic,
						member.toString(),
						ticket.topic && await crypto.queue(w => w.decrypt(ticket.topic)),
					) ?? '',
				}),
			}),
			grantAccess(interaction.channel, member, `${actorTag(ticket, interaction.user)} transferred the ticket to ${member.user.tag}`),
		]);

		client.log.info.tickets(`${interaction.user.tag} transferred ticket ${ticket.id} from ${from} to ${member.id}`);

		const $category = client.tickets.$count.categories[ticket.categoryId];
		$category[from]--;
		$category[member.id] ||= 0;
		$category[member.id]++;

		await interaction.editReply({
			embeds: [
				new EmbedBuilder()
					.setColor(ticket.guild.primaryColour)
					.setDescription(client.i18n.getMessage(ticket.guild.locale, `commands.slash.transfer.transferred${interaction.member.id !== from ? '_from' : ''}`, {
						from: `<@${from}>`,
						to: member.toString(),
						user: actorMention(ticket, interaction.user.id, client.i18n.getLocale(ticket.guild.locale)),
					})),

			],
		});

	}
};
