/**
 * Anonymous staff replies: posted by the bot under a generic "Staff" name, so nobody can see which staff member wrote
 * them. Staff can send one in any ticket with /anonymous or from the portal. In categories with `anonymous` turned on
 * every staff message is: the original is deleted and posted again by the bot.
 * (Tickets that hide the member who opened them are in anonymous-member.js.)
 *
 * Nobody can see who the staff member was through Discord, the portal or transcripts, staff and admins included.
 * The real author is kept where only someone with access to the bot's server can read it (and in the owner's server
 * export), so abuse can still be traced: the AnonymousReply row of each message (also when the archive is off),
 * `realAuthorId` of the archived message, whose author is a placeholder, and a line in the bot's own log (console and
 * log files). Messages archived before `realAuthorId` existed have their real author, and tickets have who claimed and
 * closed them, so these are hidden when they're read, in every ticket that is or was in an anonymous category
 * (hidesStaff).
 * Anonymised: relayed messages, transcripts, the portal API, the log channel, the claim, release and close request
 * messages, and the "closed by" field in the closing DM.
 *
 * Limits: Discord shows who used most slash commands (not /anonymous), and staff with access to the channel are listed
 * in its member list. Use the buttons rather than slash commands in anonymous categories.
 */

const {
	Collection, SnowflakeUtil,
} = require('discord.js');
const ExtendedEmbedBuilder = require('../embed');

// relayed messages are sent with a nonce starting with this, so the archiver can skip them (the original is
// archived instead) without waiting for `send()` to resolve
const NONCE_PREFIX = 'anon';
// messages from anonymous members (anonymous-member.js), which are archived where they're sent
const MEMBER_NONCE_PREFIX = 'memb';
// replies sent from the portal (portal.js) are archived by the route, with their real author
const WEB_NONCE_PREFIX = 'web';

// placeholder authors. Discord IDs are much longer, so these are never a real user
const STAFF_ID = '0';
const ANONYMOUS_MEMBER_ID = '1';
const PLACEHOLDER_IDS = new Set([STAFF_ID, ANONYMOUS_MEMBER_ID]);

/**
 * Whether staff are anonymous in a ticket: its category is anonymous now, or was at any time while the ticket was in it
 * (`ticket.anonymousStaff`), so changing the category or moving the ticket never shows who answered it.
 * Use this for everything that shows who did something. Whether new messages are relayed only depends on the category
 * (shouldRelay).
 * @param {{ anonymousStaff?: boolean, category?: { anonymous?: boolean } | null }} ticket
 * @returns {boolean}
 */
const hidesStaff = ticket => Boolean(ticket.category?.anonymous || ticket.anonymousStaff);

/**
 * Whether a member's name must be hidden when they do something in a ticket (the ticket's creator is always named).
 * @param {object} ticket
 * @param {string} userId
 * @returns {boolean}
 */
const isHiddenStaff = (ticket, userId) => hidesStaff(ticket) && userId !== ticket.createdById;

/**
 * Who did something in a ticket, for messages in it.
 * @param {object} ticket
 * @param {string} userId
 * @param {(key: string) => string} getMessage
 * @returns {string} a mention, or "Staff"
 */
const actorMention = (ticket, userId, getMessage) => (isHiddenStaff(ticket, userId) ? getMessage('ticket.anonymous.staff') : `<@${userId}>`);

/**
 * Who did something in a ticket, for the reasons in Discord's audit log (other staff can read it).
 * @param {object} ticket
 * @param {import('discord.js').User} user
 * @returns {string}
 */
const actorTag = (ticket, user) => (isHiddenStaff(ticket, user.id) ? 'staff' : user.tag);

/**
 * Remember who really sent an anonymous reply, by the ID of the message people can see. This doesn't depend on the
 * archive, which can be turned off (and has the original's ID, for relayed messages). Never show it.
 * @param {import('client')} client
 * @param {{ messageId: string, ticketId: string, userId: string }} options
 */
async function recordAuthor(client, {
	messageId, ticketId, userId,
}) {
	try {
		await client.prisma.anonymousReply.create({
			data: {
				id: messageId,
				ticketId,
				userId,
			},
		});
	} catch (error) {
		client.log.warn(`Failed to save who sent anonymous reply ${messageId} in ticket ${ticketId}: ${userId}`);
		client.log.error(error);
	}
}

/**
 * @param {object} options
 * @param {import('discord.js').Message} options.message
 * @param {{ createdById: string, category?: { anonymous?: boolean } | null }} options.ticket
 * @param {boolean} options.staff whether the author is staff
 * @returns {boolean}
 */
function shouldRelay({
	message,
	staff,
	ticket,
}) {
	if (!ticket.category?.anonymous) return false;
	if (!staff || message.author.bot || message.webhookId) return false;
	if (message.author.id === ticket.createdById) return false; // staff can open tickets too
	if (message.system) return false;
	return Boolean(message.content || message.attachments.size || message.stickers?.size);
}

/**
 * @param {import('discord.js').Message} message
 * @param {string} clientUserId
 * @returns {boolean} whether the message is a relay of an anonymous staff message
 */
function isRelay(message, clientUserId) {
	return message.author?.id === clientUserId && typeof message.nonce === 'string' && message.nonce.startsWith(NONCE_PREFIX);
}

/**
 * @param {import('discord.js').Message} message
 * @param {string} clientUserId
 * @returns {boolean} whether the message is a reply sent from the portal
 */
function isWebReply(message, clientUserId) {
	return message.author?.id === clientUserId && typeof message.nonce === 'string' && message.nonce.startsWith(WEB_NONCE_PREFIX);
}

/**
 * @param {import('discord.js').Message} message
 * @param {string} clientUserId
 * @returns {boolean} whether the message was posted for an anonymous member (anonymous-member.js)
 */
function isMemberMessage(message, clientUserId) {
	return message.author?.id === clientUserId && typeof message.nonce === 'string' && message.nonce.startsWith(MEMBER_NONCE_PREFIX);
}

const placeholderAuthor = (id, name) => ({
	avatar: null,
	bot: false,
	discriminator: '0',
	displayName: name,
	id,
	username: name,
});

/**
 * A view of a staff message to archive: its author is "Staff", with the real author's ID in `realAuthorId`.
 * @param {import('discord.js').Message} message
 * @param {string} staffName
 * @returns {import('discord.js').Message}
 */
function withHiddenAuthor(message, staffName) {
	return Object.create(message, {
		author: { value: placeholderAuthor(STAFF_ID, staffName) },
		member: { value: null },
		realAuthorId: { value: message.author.id },
	});
}

/**
 * Archive a message the bot posted for someone, under a placeholder author.
 * @param {import('client')} client
 * @param {object} options
 * @param {string} options.authorId STAFF_ID or ANONYMOUS_MEMBER_ID
 * @param {string} options.content
 * @param {string} options.name the placeholder's name
 * @param {string} options.realAuthorId
 * @param {import('discord.js').Message} options.sent the bot's message
 * @param {string} options.ticketId
 * @param {boolean} [options.viaWeb]
 */
async function archiveBotMessage(client, {
	authorId, content, name, realAuthorId, sent, ticketId, viaWeb = false,
}) {
	return await client.tickets.archiver.saveMessage(ticketId, {
		attachments: sent.attachments ?? new Collection(),
		author: placeholderAuthor(authorId, name),
		components: [],
		content,
		createdAt: sent.createdAt ?? new Date(),
		editedAt: null,
		embeds: [],
		guild: sent.guild,
		id: sent.id,
		member: null,
		mentions: {
			channels: new Collection(),
			members: new Collection(),
			roles: new Collection(),
		},
		realAuthorId,
		reference: null,
		viaWeb,
	});
}

/**
 * Reply to a ticket as "Staff" (/anonymous, and anonymous replies from the portal).
 * The caller must check that the member is staff for the ticket and that it's open.
 * @param {import('client')} client
 * @param {object} options
 * @param {import('discord.js').GuildTextBasedChannel} options.channel
 * @param {string} options.content
 * @param {{ attachment: string, name: string }[]} [options.files]
 * @param {import('discord.js').GuildMember} options.member who is really replying
 * @param {object} options.settings the guild's settings
 * @param {object} options.ticket with `category`
 * @param {boolean} [options.viaWeb]
 * @returns {Promise<import('discord.js').Message>}
 */
async function sendAnonymousReply(client, {
	channel, content, files = [], member, settings, ticket, viaWeb = false,
}) {
	const {
		clearStale, forwardToMember,
	} = require('./anonymous-member');
	const { handleGhostPing } = require('./ghost-ping');
	const { resolveCategorySettings } = require('./options');
	const name = client.i18n.getLocale(settings.locale)('ticket.anonymous.staff');
	const author = {
		iconURL: channel.guild.iconURL() ?? undefined,
		name,
	};
	const embed = new ExtendedEmbedBuilder()
		.setColor(settings.primaryColour)
		.setAuthor(author);
	if (content) embed.setDescription(content);
	const sent = await channel.send({
		allowedMentions: { parse: [] },
		embeds: [embed],
		enforceNonce: true,
		files,
		nonce: `${NONCE_PREFIX}${SnowflakeUtil.generate()}`.slice(0, 25),
	});
	// the real author is only written to the bot's own log, never to Discord
	client.log.info.tickets(`Anonymous ${viaWeb ? 'web ' : ''}reply ${sent.id} in ticket ${ticket.id} was sent by ${member.user.tag} (${member.id})`);
	await recordAuthor(client, {
		messageId: sent.id,
		ticketId: ticket.id,
		userId: member.id,
	});
	if (viaWeb || resolveCategorySettings(settings, ticket.category).archive) {
		await archiveBotMessage(client, {
			authorId: STAFF_ID,
			content,
			name,
			realAuthorId: member.id,
			sent,
			ticketId: ticket.id,
			viaWeb,
		});
	}
	// staff replying to a ticket they opened themselves aren't answering it
	const own = ticket.createdById === member.id;
	const data = {
		lastMessageAt: new Date(),
		waitingOn: own ? 'STAFF' : 'CREATOR',
	};
	if (!own && !ticket.firstResponseAt) data.firstResponseAt = new Date();
	await client.prisma.ticket.update({
		data,
		where: { id: ticket.id },
	});
	await clearStale(client, ticket.id, channel);
	await forwardToMember(client, {
		author,
		channel,
		content,
		files,
		settings,
		ticket,
	});
	if (!viaWeb) {
		await handleGhostPing(client, {
			author: member.user,
			channel,
			mentions: { users: new Collection() },
		}, ticket, settings, true).catch(error => client.log.error(error));
	}
	return sent;
}

/**
 * Remove who the anonymous people in a ticket are from its database row, before it leaves the bot.
 * @param {object} ticket
 * @returns {object} the same ticket
 */
function stripIdentities(ticket) {
	delete ticket.anonymousCreatorId;
	delete ticket.anonymousReplies;
	for (const message of ticket.archivedMessages ?? []) delete message.realAuthorId;
	return ticket;
}

/**
 * Post a staff message again as the bot, then delete the original.
 * @param {import('client')} client
 * @param {import('discord.js').Message} message
 * @param {object} settings the guild's settings
 * @param {(key: string, args?: object) => string} getMessage
 * @returns {Promise<import('discord.js').Message>}
 */
async function relayMessage(client, message, settings, getMessage) {
	const embed = new ExtendedEmbedBuilder()
		.setColor(settings.primaryColour)
		.setAuthor({
			iconURL: message.guild.iconURL() ?? undefined,
			name: getMessage('ticket.anonymous.staff'),
		});
	if (message.content) embed.setDescription(message.content);
	const relay = await message.channel.send({
		allowedMentions: { parse: ['users'] }, // never @everyone or roles from a relay
		embeds: [embed],
		enforceNonce: true,
		files: [...message.attachments.values()].map(a => ({
			attachment: a.url,
			name: a.name,
		})),
		nonce: `${NONCE_PREFIX}${message.id.slice(-20)}`.slice(0, 25),
		reply: message.reference?.messageId
			? {
				failIfNotExists: false,
				messageReference: message.reference.messageId,
			}
			: undefined,
	});
	// the real author is only written to the bot's own log, never to Discord
	client.log.info.tickets(`Anonymous message ${message.id} in ticket ${message.channel.id} was sent by ${message.author.tag} (${message.author.id})`);
	await recordAuthor(client, {
		messageId: relay.id,
		ticketId: message.channel.id,
		userId: message.author.id,
	});
	// the archived original must not be marked as deleted
	client.tickets.$relayed.add(message.id);
	await message.delete().catch(error => {
		client.tickets.$relayed.delete(message.id);
		throw error;
	});
	return relay;
}

/**
 * Hide staff in a decoded transcript (see workers/transcript.js) for someone who isn't staff.
 * Everyone except the ticket's creator (or anonymous member) and bots is shown as "Staff".
 * @param {object} ticket
 * @param {string} staffName
 * @returns {object} the same ticket
 */
function anonymiseTranscript(ticket, staffName) {
	const staff = {
		avatar: null,
		bot: false,
		discriminator: '0',
		displayName: staffName,
		roleId: null,
		userId: '0',
		username: staffName,
	};
	const isHidden = user => Boolean(user) && user.userId !== ticket.createdById && user.userId !== ANONYMOUS_MEMBER_ID && !user.bot;
	const hide = user => (isHidden(user) ? staff : user);
	ticket.archivedUsers = ticket.archivedUsers.filter(user => !isHidden(user)).concat(staff);
	for (const message of ticket.archivedMessages) message.author = hide(message.author);
	ticket.claimedBy = hide(ticket.claimedBy);
	ticket.closedBy = hide(ticket.closedBy);
	return ticket;
}

/**
 * Hide staff IDs in a raw ticket row (admin API, webhooks), and anonymous members in any ticket. Bots and the
 * creator are kept.
 * Works on rows with or without archived data; `archivedUsers` must already be decrypted.
 * @param {object} ticket a ticket row; staff aren't hidden unless `anonymous` is true
 * @param {boolean} anonymous whether staff are anonymous in the ticket (hidesStaff)
 * @param {string} [staffName]
 * @returns {object} the same ticket
 */
function anonymiseTicketRow(ticket, anonymous, staffName = 'Staff') {
	stripIdentities(ticket);
	if (!anonymous) return ticket;
	const bots = new Set((ticket.archivedUsers ?? []).filter(user => user.bot).map(user => user.userId));
	const isHidden = id => Boolean(id) && id !== ticket.createdById && id !== ANONYMOUS_MEMBER_ID && !bots.has(id);
	const hide = id => (isHidden(id) ? STAFF_ID : id);
	if ('claimedById' in ticket) ticket.claimedById = hide(ticket.claimedById);
	if ('closedById' in ticket) ticket.closedById = hide(ticket.closedById);
	if (Array.isArray(ticket.archivedMessages)) {
		for (const message of ticket.archivedMessages) message.authorId = hide(message.authorId);
	}
	if (Array.isArray(ticket.archivedUsers)) {
		const hadStaff = ticket.archivedUsers.some(user => isHidden(user.userId));
		ticket.archivedUsers = ticket.archivedUsers.filter(user => !isHidden(user.userId));
		if (hadStaff) {
			ticket.archivedUsers.push({
				avatar: null,
				bot: false,
				discriminator: '0',
				displayName: staffName,
				roleId: null,
				ticketId: ticket.id,
				userId: STAFF_ID,
				username: staffName,
			});
		}
	}
	return ticket;
}

module.exports = {
	ANONYMOUS_MEMBER_ID,
	MEMBER_NONCE_PREFIX,
	NONCE_PREFIX,
	PLACEHOLDER_IDS,
	STAFF_ID,
	WEB_NONCE_PREFIX,
	actorMention,
	actorTag,
	anonymiseTicketRow,
	anonymiseTranscript,
	archiveBotMessage,
	hidesStaff,
	isHiddenStaff,
	isMemberMessage,
	isRelay,
	isWebReply,
	relayMessage,
	sendAnonymousReply,
	shouldRelay,
	stripIdentities,
	withHiddenAuthor,
};
