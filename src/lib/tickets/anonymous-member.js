/**
 * Anonymous members: in categories with `anonymousCreator` turned on, a member opens a ticket without anyone seeing
 * who they are. They're never added to the channel (its member list would give them away). They chat in their DMs
 * with the bot instead, or in the portal, and the bot passes messages both ways. Staff answer in the channel as usual
 * with their own name, or anonymously with /anonymous (or always, if the category's `anonymous` is on too).
 *
 * Who the member is can always be found out if it's needed for safety or legal reasons, but not through Discord, the
 * portal or transcripts, by staff or admins. It's in the database, the bot's own log and the owner's server export.
 *
 * - `ticket.createdById` is the BOT, so code that shows who opened a ticket can't reveal the member by accident
 * - `ticket.anonymousCreatorId` is the member. Only use it to check who someone is or to message them; never show it
 * - their messages are archived with a placeholder author (ANONYMOUS_MEMBER_ID) and their ID in `realAuthorId`
 *
 * Whether a ticket is anonymous is decided when it opens; changing the category or moving the ticket doesn't change it.
 *
 * Limits: edits and deletions aren't passed on, and nor are the bot's own messages in the channel, other than the ones
 * sent with notifyMember().
 */

const {
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
	SnowflakeUtil,
	StringSelectMenuBuilder,
	StringSelectMenuOptionBuilder,
} = require('discord.js');
const ms = require('ms');
const ExtendedEmbedBuilder = require('../embed');
const { buttonEmoji } = require('../icons');
const {
	ANONYMOUS_MEMBER_ID, MEMBER_NONCE_PREFIX, archiveBotMessage,
} = require('./anonymous');
const {
	getPingRoles, resolveCategorySettings,
} = require('./options');
const { RateLimit } = require('./portal');

// the same as portal replies: 5 per 10 seconds
const rateLimit = new RateLimit(5, 10_000);
const TICKET_INCLUDE = {
	category: true,
	guild: true,
};
const dmKey = messageId => `anonymous-member/dm:${messageId}`;

/**
 * The user who really opened a ticket. Only for checks, limits and DMs; never show it.
 * @param {{ anonymousCreatorId?: string | null, createdById: string }} ticket
 * @returns {string}
 */
const ownerId = ticket => ticket.anonymousCreatorId ?? ticket.createdById;

/**
 * A Prisma `where` for the tickets a user opened, including anonymously. Never use it to show one user's tickets to
 * someone else.
 * @param {string} userId
 */
const ownedBy = userId => ({ OR: [{ createdById: userId }, { anonymousCreatorId: userId }] });

/**
 * What to show instead of the member, for code that expects a GuildMember.
 * @param {(key: string) => string} getMessage
 */
function placeholderMember(getMessage) {
	const name = getMessage('ticket.anonymous.member');
	return {
		displayAvatarURL: () => undefined,
		displayName: name,
		mention: name, // for tag placeholders
		toString: () => name,
		user: { username: name },
		username: name,
	};
}

/**
 * How to mention a ticket's creator in the ticket.
 * @param {object} ticket
 * @param {(key: string) => string} getMessage
 * @returns {string}
 */
const creatorMention = (ticket, getMessage) => (ticket.anonymousCreatorId
	? getMessage('ticket.anonymous.member')
	: `<@${ticket.createdById}>`);

/** @returns {ActionRowBuilder} the buttons in the member's DMs (buttons/anonymous.js) */
function memberButtons(getMessage, ticketId, names) {
	const buttons = {
		accept: ['accept_close_request', ButtonStyle.Success],
		close: ['close', ButtonStyle.Danger],
		reject: ['reject_close_request', ButtonStyle.Danger],
	};
	return new ActionRowBuilder().addComponents(names.map(name => {
		const [key, style] = buttons[name];
		return new ButtonBuilder()
			.setCustomId(JSON.stringify({
				action: 'anonymous',
				do: name,
				ticket: ticketId,
			}))
			.setStyle(style)
			.setEmoji(buttonEmoji(getMessage, key))
			.setLabel(getMessage(`buttons.${key}.text`));
	}));
}

const ticketLabel = ticket => `${ticket.category?.name ?? ''} #${ticket.number}`.trim();

/**
 * Tell the member, before the ticket opens, how it works. Throws if they can't get DMs from the bot, because then
 * they couldn't chat.
 * @returns {Promise<import('discord.js').Message>}
 */
async function sendIntro({
	category, creator, getMessage, guild, number,
}) {
	return await creator.send({
		embeds: [
			new ExtendedEmbedBuilder({
				iconURL: guild.iconURL(),
				text: category.guild.footer,
			})
				.setColor(category.guild.primaryColour)
				.setTitle(getMessage('dm.anonymous.opened.title', { guild: guild.name }))
				.setDescription([
					getMessage('dm.anonymous.opened.description', { ticket: `${category.name} #${number}` }).trim(),
					category.guild.anonymousTicketNotice || getMessage('dm.anonymous.opened.notice'),
				].join('\n\n')),
		],
	});
}

/**
 * Once the ticket exists: add the close button to the intro and remember which ticket it's for.
 */
async function linkIntro(client, intro, ticketId, getMessage) {
	if (!intro?.id) return;
	await client.keyv.set(dmKey(intro.id), ticketId, ms('30d'));
	await intro.edit({ components: [memberButtons(getMessage, ticketId, ['close'])] }).catch(() => null);
}

/**
 * Send a DM about a ticket to its anonymous member.
 * @param {import('client')} client
 * @param {object} ticket needs `id` and `anonymousCreatorId`; nothing is sent for other tickets
 * @param {object} payload
 * @returns {Promise<boolean>} whether it was delivered
 */
async function notifyMember(client, ticket, payload) {
	if (!ticket?.anonymousCreatorId) return false;
	try {
		const guild = client.guilds.cache.get(ticket.guildId);
		// only while they're in the server, like members who can see their ticket's channel
		const member = await guild.members.fetch(ticket.anonymousCreatorId);
		const sent = await member.send(payload);
		if (sent?.id) await client.keyv.set(dmKey(sent.id), ticket.id, ms('30d'));
		return true;
	} catch (error) {
		client.log.verbose(`Couldn't send a DM to the member of anonymous ticket ${ticket.id}: ${error.message}`);
		return false;
	}
}

/**
 * Pass a reply from the channel or the portal on to the member. If it can't be delivered, the channel is told.
 * @param {import('client')} client
 * @param {object} options
 * @param {{ iconURL?: string, name: string }} options.author
 * @param {import('discord.js').GuildTextBasedChannel} options.channel
 * @param {string} options.content
 * @param {{ attachment: string, name: string }[]} [options.files]
 * @param {object} options.settings the guild's settings
 * @param {object} options.ticket with `category`
 */
async function forwardToMember(client, {
	author, channel, content, files = [], settings, ticket,
}) {
	if (!ticket.anonymousCreatorId) return;
	const getMessage = client.i18n.getLocale(settings.locale);
	const embed = new ExtendedEmbedBuilder()
		.setColor(settings.primaryColour)
		.setAuthor(author)
		.setFooter({ text: `${channel.guild.name} • ${ticketLabel(ticket)}` });
	if (content) embed.setDescription(content.slice(0, 4096));
	const payload = { embeds: [embed] };
	// a file can be too big for the bot to send; the text still goes through
	const delivered = files.length
		? await notifyMember(client, ticket, {
			...payload,
			files,
		})
		: await notifyMember(client, ticket, payload);
	if (delivered) return;
	const partly = files.length > 0 && Boolean(content) && await notifyMember(client, ticket, payload);
	await channel.send({
		embeds: [
			new ExtendedEmbedBuilder()
				.setColor(settings.errorColour ?? 'Red')
				.setDescription(getMessage(partly ? 'ticket.anonymous.files_undelivered' : 'ticket.anonymous.undelivered')),
		],
	}).catch(error => client.log.error(error));
}

/**
 * Forget that a ticket is stale (or has a close request), because someone replied.
 */
async function clearStale(client, ticketId, channel) {
	const stale = client.tickets.$stale.get(ticketId);
	if (!stale) return;
	client.tickets.$stale.delete(ticketId);
	if (stale.message) await channel.messages.delete(stale.message.id).catch(() => null);
}

/**
 * Post a message in a ticket as its anonymous member, and archive it.
 * @param {import('client')} client
 * @param {object} options
 * @param {import('discord.js').GuildTextBasedChannel} options.channel
 * @param {string} options.content
 * @param {{ attachment: string, name: string }[]} [options.files]
 * @param {object} options.settings the guild's settings
 * @param {object} options.ticket with `category`
 * @param {import('discord.js').User} options.user the real member
 * @param {boolean} [options.viaWeb]
 * @returns {Promise<import('discord.js').Message>}
 */
async function postAsMember(client, {
	channel, content, files = [], settings, ticket, user, viaWeb = false,
}) {
	const name = client.i18n.getLocale(settings.locale)('ticket.anonymous.member');
	const embed = new ExtendedEmbedBuilder()
		.setColor(settings.primaryColour)
		.setAuthor({ name });
	if (content) embed.setDescription(content);
	const sent = await channel.send({
		allowedMentions: { parse: [] },
		embeds: [embed],
		enforceNonce: true,
		files,
		nonce: `${MEMBER_NONCE_PREFIX}${SnowflakeUtil.generate()}`.slice(0, 25),
	});
	// the real author is only written to the bot's own log, never to Discord
	client.log.info.tickets(`Anonymous member message ${sent.id} in ticket ${ticket.id} was sent by ${user.tag} (${user.id})`);
	if (resolveCategorySettings(settings, ticket.category).archive) {
		await archiveBotMessage(client, {
			authorId: ANONYMOUS_MEMBER_ID,
			content,
			name,
			realAuthorId: user.id,
			sent,
			ticketId: ticket.id,
			viaWeb,
		});
	}
	await client.prisma.ticket.update({
		data: {
			lastMessageAt: new Date(),
			waitingOn: 'STAFF',
		},
		where: { id: ticket.id },
	});
	await clearStale(client, ticket.id, channel);
	return sent;
}

/**
 * Handle a DM from someone with an open anonymous ticket.
 * @param {import('client')} client
 * @param {import('discord.js').Message} message
 * @returns {Promise<boolean>} false if it isn't for an anonymous ticket (so the bot can offer to open one)
 */
async function handleDirectMessage(client, message) {
	const tickets = (await client.prisma.ticket.findMany({
		include: TICKET_INCLUDE,
		orderBy: { createdAt: 'desc' },
		where: {
			anonymousCreatorId: message.author.id,
			open: true,
		},
	})).filter(ticket => client.guilds.cache.has(ticket.guildId));

	const replyTo = message.reference?.messageId && await client.keyv.get(dmKey(message.reference.messageId));
	let ticket = tickets.find(t => t.id === replyTo);
	if (!ticket && replyTo) {
		// never send a reply about one ticket to another
		const closed = await client.prisma.ticket.findUnique({
			include: TICKET_INCLUDE,
			where: { id: replyTo },
		});
		await replyError(client, message, closed, 'closed');
		return true;
	}
	if (tickets.length === 0) return false;
	if (!ticket && tickets.length === 1) ticket = tickets[0];
	if (!ticket) ticket = await askWhichTicket(client, message, tickets);
	if (ticket) await deliver(client, ticket, message);
	return true;
}

const replyError = async (client, message, ticket, key) => {
	const getMessage = client.i18n.getLocale(ticket?.guild.locale);
	await message.reply({
		embeds: [
			new ExtendedEmbedBuilder()
				.setColor(ticket?.guild.errorColour ?? 'Red')
				.setDescription(getMessage(`dm.anonymous.${key}`)),
		],
	}).catch(() => null);
};

async function askWhichTicket(client, message, tickets) {
	const getMessage = client.i18n.getLocale(tickets[0].guild.locale);
	const prompt = await message.reply({
		components: [
			new ActionRowBuilder().addComponents(
				new StringSelectMenuBuilder()
					.setCustomId(message.id)
					.setPlaceholder(getMessage('dm.anonymous.choose'))
					.setOptions(tickets.slice(0, 25).map(ticket => new StringSelectMenuOptionBuilder()
						.setValue(ticket.id)
						.setLabel(ticketLabel(ticket).slice(0, 100))
						.setDescription((client.guilds.cache.get(ticket.guildId).name).slice(0, 100)))),
			),
		],
		content: getMessage('dm.anonymous.choose'),
	});
	try {
		const interaction = await prompt.awaitMessageComponent({ time: ms('5m') });
		await interaction.deferUpdate();
		return tickets.find(ticket => ticket.id === interaction.values[0]);
	} catch {
		await replyError(client, message, tickets[0], 'not_sent');
		return null;
	} finally {
		await prompt.delete().catch(() => null);
	}
}

async function deliver(client, ticket, message) {
	const guild = client.guilds.cache.get(ticket.guildId);
	const member = await guild.members.fetch(message.author.id).catch(() => null);
	// they can't get around leaving, a ban or a timeout by using the bot
	if (!member || member.isCommunicationDisabled()) return await replyError(client, message, ticket, 'not_allowed');
	if (!rateLimit.take(message.author.id)) return await replyError(client, message, ticket, 'too_fast');

	const content = [message.content, ...[...(message.stickers?.values() ?? [])].map(sticker => `[${sticker.name}]`)]
		.filter(Boolean)
		.join('\n');
	if (!content && !message.attachments.size) return;
	// it may have been closed while they were choosing it
	const current = await client.prisma.ticket.findUnique({
		select: { open: true },
		where: { id: ticket.id },
	});
	if (!current?.open) return await replyError(client, message, ticket, 'closed');
	const channel = client.channels.cache.get(ticket.id) ?? await client.channels.fetch(ticket.id).catch(() => null);
	if (!channel || channel.guildId !== ticket.guildId) return await replyError(client, message, ticket, 'not_sent');
	try {
		await postAsMember(client, {
			channel,
			content,
			files: [...message.attachments.values()].map(a => ({
				attachment: a.url,
				name: a.name,
			})),
			settings: ticket.guild,
			ticket,
			user: message.author,
		});
	} catch (error) {
		client.log.warn(`Failed to post an anonymous member's message in ticket ${ticket.id}`);
		client.log.error(error);
		return await replyError(client, message, ticket, 'not_sent');
	}
	await message.react('✅').catch(() => null);
}

/**
 * The member asked to close their ticket (from their DMs). Staff are asked in the channel, unless the server has
 * turned close requests off.
 * @param {import('client')} client
 * @param {object} ticket from TicketManager.getTicket
 * @returns {Promise<boolean>} true if it was closed, false if staff were asked
 */
async function requestClose(client, ticket) {
	const getMessage = client.i18n.getLocale(ticket.guild.locale);
	const channel = client.channels.cache.get(ticket.id) ?? await client.channels.fetch(ticket.id).catch(() => null);
	// "closed by the bot" means closed by the anonymous member, like `createdById`
	const closedBy = client.user.id;
	if (ticket.guild.closeRequests === false || !channel || channel.guildId !== ticket.guildId) {
		await client.tickets.finallyClose(ticket.id, { closedBy });
		return true;
	}
	const button = (accepted, style, key) => new ButtonBuilder()
		.setCustomId(JSON.stringify({
			accepted,
			action: 'close',
			expect: 'staff',
		}))
		.setStyle(style)
		.setEmoji(buttonEmoji(getMessage, key))
		.setLabel(getMessage(`buttons.${key}.text`));
	await clearStale(client, ticket.id, channel);
	const sent = await channel.send({
		components: [
			new ActionRowBuilder().addComponents(
				button(true, ButtonStyle.Success, 'accept_close_request'),
				button(false, ButtonStyle.Danger, 'reject_close_request'),
			),
		],
		embeds: [
			new ExtendedEmbedBuilder()
				.setColor(ticket.guild.primaryColour)
				.setTitle(getMessage('ticket.close.user_request.title', { requestedBy: getMessage('ticket.anonymous.member') })),
		],
	});
	const { autoClose } = resolveCategorySettings(ticket.guild, ticket.category);
	client.tickets.$stale.set(ticket.id, {
		closeAt: autoClose ? Date.now() + autoClose : null,
		closedBy,
		message: sent,
		messages: 0,
		reason: null,
		staleSince: Date.now(),
	});
	return false;
}

/** The category's normal ping roles: which of its ping rules match would say something about the member's roles. */
const memberPingRoles = category => getPingRoles(category, () => false);

module.exports = {
	clearStale,
	creatorMention,
	forwardToMember,
	handleDirectMessage,
	linkIntro,
	memberButtons,
	memberPingRoles,
	notifyMember,
	ownedBy,
	ownerId,
	placeholderMember,
	postAsMember,
	requestClose,
	sendIntro,
};
