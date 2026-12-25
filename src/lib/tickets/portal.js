/* eslint-disable no-underscore-dangle */
/**
 * The archive portal API (upstream #337): ticket lists, transcripts, replies and closing from the web.
 * Routes are in src/routes/api/guilds/[guild]/tickets. The agreed response shapes are in the PR description.
 *
 * Who can see what (the same people who can see the ticket in Discord or get its transcript with /transcript):
 * - server managers (Manage Server) and bot operators can see every ticket in the guild
 * - staff can see tickets in the categories they're staff for, except open tickets that someone else claimed in a
 *   category that hides claimed tickets
 * - anyone else can only see tickets they created
 * - in tickets that are or were in an anonymous category (anonymous.js), staff authors are shown as a fixed "Staff" author to everyone, staff
 *   included; the real author is only in the database (and the bot's log files)
 * - members who opened a ticket anonymously (anonymous-member.js) are shown as a fixed author too, also to staff
 */

const { EventEmitter } = require('node:events');
const { PermissionsBitField } = require('discord.js');
const { pools } = require('../threads');
const {
	normaliseComponents, normaliseEmbeds,
} = require('./archive-content');
const { hidesStaff } = require('./anonymous');

const { crypto } = pools;

/** the author shown instead of staff in anonymous tickets */
const STAFF_AUTHOR = Object.freeze({
	avatar: null,
	bot: false,
	displayName: 'Staff',
	id: '0',
	roleColour: null,
	username: 'Staff',
});

/** the author shown instead of a member who opened a ticket anonymously (see anonymous-member.js) */
const ANONYMOUS_MEMBER = Object.freeze({
	avatar: null,
	displayName: 'Anonymous member',
	id: '1',
	username: 'Anonymous member',
});

const decrypt = value => (value ? crypto.queue(w => w.decrypt(value)) : value);

/**
 * Events for the live stream (`GET .../events`). Each event has `ticketId`, so listeners filter by ticket.
 * - `message` `{ ticketId, messageId }` after a message is archived
 * - `message-deleted` `{ ticketId, messageId }`
 * - `ticket-closed` `{ ticketId }`
 * @param {import('client')} client
 * @returns {EventEmitter}
 */
function getPortalEvents(client) {
	if (!client.portalEvents) {
		client.portalEvents = new EventEmitter();
		client.portalEvents.setMaxListeners(0); // one listener per open browser tab
	}
	return client.portalEvents;
}

/**
 * The open live stream of each user (see the events route). Each user gets one: a new one (a page reload, or
 * another tab) replaces the old one. Streams are told when their user's roles change or they leave a server, so
 * they can check access again straight away.
 * @param {import('client')} client
 * @returns {Map<string, { close: (event: string) => void, onMemberChange: (guildId: string, removed: boolean) => void }>}
 */
function getPortalStreams(client) {
	if (!client.portalStreams) {
		client.portalStreams = new Map();
		const notify = removed => member => {
			if (member?.id && member.guild?.id) client.portalStreams.get(member.id)?.onMemberChange(member.guild.id, removed);
		};
		client.on?.('guildMemberUpdate', (oldMember, newMember) => notify(false)(newMember));
		client.on?.('guildMemberRemove', notify(true));
	}
	return client.portalStreams;
}

/**
 * @typedef {object} Viewer
 * @property {import('discord.js').Guild} guild
 * @property {string} userId
 * @property {boolean} admin can see every ticket in the guild
 * @property {number[]} staffCategories the categories the viewer is staff for (empty for admins, who are staff for all)
 * @property {boolean} staff whether the viewer is staff for any category
 */

/**
 * @param {import('client')} client
 * @param {string} guildId
 * @param {string} userId
 * @returns {Promise<Viewer>}
 */
async function getViewer(client, guildId, userId) {
	const guild = client.guilds.cache.get(guildId);
	const member = guild.members.cache.get(userId) ?? await guild.members.fetch(userId).catch(() => null);
	const admin = client.supers.includes(userId) ||
		Boolean(member?.permissions.has(PermissionsBitField.Flags.ManageGuild));
	let staffCategories = [];
	if (member && !admin) {
		const categories = await client.prisma.category.findMany({
			select: {
				id: true,
				staffRoles: true,
			},
			where: { guildId: guild.id },
		});
		staffCategories = categories
			.filter(category => (category.staffRoles ?? []).some(role => member.roles.cache.has(role)))
			.map(category => category.id);
	}
	return {
		admin,
		guild,
		staff: admin || staffCategories.length > 0,
		staffCategories,
		userId,
	};
}

/**
 * Whether the viewer is staff for this ticket: what Discord shows them, not just whether they're staff somewhere.
 * @param {Viewer} viewer
 * @param {object} ticket a ticket row with `category`
 * @returns {boolean}
 */
function isTicketStaff(viewer, ticket) {
	if (viewer.admin) return true;
	if (!viewer.staffCategories.includes(ticket.categoryId)) return false;
	// claimed tickets are hidden from the rest of the staff in Discord while they're open
	if (ticket.open && ticket.category?.claimHide && ticket.claimedById && ticket.claimedById !== viewer.userId) return false;
	return true;
}

/**
 * A Prisma `where` for the tickets the viewer may see (combine it with the guild's ID).
 * @param {Viewer} viewer
 * @returns {object}
 */
function viewableWhere(viewer) {
	if (viewer.admin) return {};
	return {
		OR: [
			{ createdById: viewer.userId },
			{ anonymousCreatorId: viewer.userId },
			{
				categoryId: { in: viewer.staffCategories },
				NOT: {
					AND: [
						{ open: true },
						{ category: { claimHide: true } },
						{ claimedById: { not: null } },
						{ claimedById: { not: viewer.userId } },
					],
				},
			},
		],
	};
}

/**
 * Find a ticket in a guild that the viewer may see, or send an error.
 * Tickets the viewer can't see get a 404, the same as tickets that don't exist.
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} res
 * @param {object} [include] Prisma `include`
 * @returns {Promise<{ ticket: object, guild: import('discord.js').Guild, staff: boolean } | null>} `staff`: for this ticket
 */
async function findViewableTicket(req, res, include = {}) {
	/** @type {import('client')} */
	const client = req.routeOptions.config.client;
	const viewer = await getViewer(client, req.params.guild, req.user.id);
	const { guild } = viewer;
	const ticket = /^\d{17,20}$/.test(req.params.ticket)
		? await client.prisma.ticket.findFirst({
			include: {
				category: true,
				...include,
			},
			where: {
				guildId: guild.id,
				id: req.params.ticket,
			},
		})
		: null;
	const staff = Boolean(ticket) && isTicketStaff(viewer, ticket);
	if (!ticket || !canView(ticket, req.user.id, staff)) {
		res.code(404).send({
			error: 'Not Found',
			message: 'The requested resource could not be found.',
			statusCode: 404,
		});
		return null;
	}
	return {
		guild,
		staff,
		ticket,
	};
}

/**
 * Whether a user can still see a ticket, for connections that stay open (the live stream): they're still in the
 * server and still allowed to see the ticket (they may have lost a staff role, or the ticket was claimed and hidden).
 * @param {import('client')} client
 * @param {string} guildId
 * @param {string} userId
 * @param {string} ticketId
 * @returns {Promise<boolean>}
 */
async function canStillView(client, guildId, userId, ticketId) {
	const guild = client.guilds.cache.get(guildId);
	if (!guild || client.banned_guilds?.has(guildId)) return false;
	const member = guild.members.cache.get(userId) ?? await guild.members.fetch(userId).catch(() => null);
	if (!member) return false;
	const viewer = await getViewer(client, guildId, userId);
	const ticket = await client.prisma.ticket.findFirst({
		include: { category: true },
		where: {
			guildId,
			id: ticketId,
		},
	});
	if (!ticket) return false;
	return canView(ticket, userId, isTicketStaff(viewer, ticket));
}

/**
 * @param {object} ticket a ticket row
 * @param {string} userId
 * @param {boolean} staff
 * @returns {boolean}
 */
const canView = (ticket, userId, staff) => staff || isOwner(ticket, userId);

/**
 * Whether a user opened a ticket (also anonymously).
 * @param {object} ticket a ticket row
 * @param {string} userId
 * @returns {boolean}
 */
const isOwner = (ticket, userId) => (ticket.anonymousCreatorId ?? ticket.createdById) === userId;

/**
 * @param {object} ticket a ticket row
 * @param {string} userId
 * @param {boolean} staff
 * @returns {{ canClose: boolean, canReply: boolean, canReplyAnonymously: boolean, isStaff: boolean }}
 */
function getPermissions(ticket, userId, staff) {
	const involved = canView(ticket, userId, staff);
	return {
		canClose: involved && ticket.open,
		canReply: involved && ticket.open,
		// staff can choose; in anonymous categories (and for anonymous members) there's nothing to choose
		canReplyAnonymously: staff && ticket.open && !isOwner(ticket, userId) && !ticket.category?.anonymous,
		isStaff: staff,
	};
}

/**
 * @param {object} category
 * @returns {{ emoji: string, id: number, name: string } | null}
 */
const serializeCategory = category => (category
	? {
		emoji: category.emoji,
		id: category.id,
		name: category.name,
	}
	: null);

/**
 * @param {object} ticket a ticket row with `category`
 * @returns {Promise<object>} in anonymous tickets, staff are "0" and the member who opened it is "1"
 */
async function serializeTicket(ticket) {
	const hide = id => {
		if (!id) return id;
		// in tickets opened anonymously, `createdById` is the bot
		if (id === ticket.createdById) return ticket.anonymousCreatorId ? ANONYMOUS_MEMBER.id : id;
		return hidesStaff(ticket) ? STAFF_AUTHOR.id : id;
	};
	return {
		category: serializeCategory(ticket.category),
		claimedById: hide(ticket.claimedById) ?? null,
		closedById: hide(ticket.closedById) ?? null,
		closedAt: ticket.closedAt,
		createdAt: ticket.createdAt,
		createdById: hide(ticket.createdById),
		id: ticket.id,
		messageCount: ticket._count?.archivedMessages ?? ticket.messageCount ?? 0,
		number: ticket.number,
		open: ticket.open,
		topic: ticket.topic ? await decrypt(ticket.topic) : null,
	};
}

/**
 * Add each ticket's number of archived messages (`_count`, like Prisma's own). Prisma's `_count` counts the messages
 * of every ticket there is, however few are being listed.
 * @template {object} T
 * @param {import('client')} client
 * @param {T[]} tickets ticket rows
 * @returns {Promise<T[]>} the same tickets
 */
async function addMessageCounts(client, tickets) {
	const counts = new Map();
	const chunk = 500; // databases limit the number of parameters in a query
	for (let i = 0; i < tickets.length; i += chunk) {
		const rows = await client.prisma.archivedMessage.groupBy({
			_count: { _all: true },
			by: ['ticketId'],
			where: { ticketId: { in: tickets.slice(i, i + chunk).map(ticket => ticket.id) } },
		});
		for (const row of rows) counts.set(row.ticketId, row._count._all);
	}
	for (const ticket of tickets) ticket._count = { archivedMessages: counts.get(ticket.id) ?? 0 };
	return tickets;
}

/**
 * A `users` map for a list of tickets, from Discord's cache (the users may not be archived yet for open tickets).
 * @param {import('discord.js').Guild} guild
 * @param {string[]} ids
 * @returns {Promise<Record<string, { avatar: string | null, displayName: string, username: string }>>}
 */
async function getUsers(guild, ids) {
	const users = {};
	for (const id of new Set(ids.filter(Boolean))) {
		if (id === STAFF_AUTHOR.id || id === ANONYMOUS_MEMBER.id) {
			const placeholder = id === STAFF_AUTHOR.id ? STAFF_AUTHOR : ANONYMOUS_MEMBER;
			users[id] = {
				avatar: null,
				displayName: placeholder.displayName,
				username: placeholder.username,
			};
			continue;
		}
		const member = guild.members.cache.get(id);
		const user = member?.user ?? guild.client.users?.cache.get(id) ?? await guild.client.users?.fetch(id).catch(() => null);
		users[id] = user
			? {
				avatar: member?.displayAvatarURL?.() ?? user.displayAvatarURL?.() ?? null,
				displayName: member?.displayName ?? user.globalName ?? user.username,
				username: user.username,
			}
			: {
				avatar: null,
				displayName: 'Unknown user',
				username: 'unknown',
			};
	}
	return users;
}

/**
 * Discord's attachment URLs expire (the `ex` query parameter, in hex seconds).
 * @param {string} url
 * @param {number} [now]
 * @returns {boolean}
 */
function isExpired(url, now = Date.now()) {
	try {
		const ex = new URL(url).searchParams.get('ex');
		if (!ex) return false;
		return parseInt(ex, 16) * 1000 <= now + 60_000;
	} catch {
		return false;
	}
}

/**
 * Get fresh URLs for expired attachments from Discord. If that fails, the attachments are marked as expired.
 * @param {import('client')} client
 * @param {{ url: string, expired?: boolean }[]} attachments
 */
async function refreshAttachments(client, attachments) {
	const stale = attachments.filter(a => isExpired(a.url));
	if (stale.length === 0) return;
	let refreshed = [];
	try {
		// up to 50 URLs per request
		for (let i = 0; i < stale.length; i += 50) {
			const { refreshed_urls: urls } = await client.rest.post('/attachments/refresh-urls', { body: { attachment_urls: stale.slice(i, i + 50).map(a => a.url) } });
			refreshed = refreshed.concat(urls);
		}
	} catch (error) {
		client.log.verbose.http?.('Failed to refresh attachment URLs', error);
	}
	const fresh = new Map(refreshed.map(r => [r.original, r.refreshed]));
	for (const attachment of stale) {
		if (fresh.has(attachment.url)) attachment.url = fresh.get(attachment.url);
		else attachment.expired = true;
	}
}

/**
 * Turn archived messages into the API's message shape.
 * @param {import('client')} client
 * @param {object} ticket a ticket row with `category`
 * @param {object[]} messages archived message rows
 * @returns {Promise<object[]>}
 */
async function serializeMessages(client, ticket, messages) {
	// only the authors of these messages, not everyone who was ever mentioned in the ticket
	const archivedUsers = await client.prisma.archivedUser.findMany({
		include: { role: true },
		where: {
			ticketId: ticket.id,
			userId: { in: [...new Set(messages.map(message => message.authorId))] },
		},
	});
	const users = new Map(await Promise.all(archivedUsers.map(async u => [u.userId, {
		avatar: u.avatar,
		bot: u.bot,
		displayName: u.displayName ? await decrypt(u.displayName) : null,
		id: u.userId,
		roleColour: u.role?.colour ? `#${u.role.colour}` : null,
		username: await decrypt(u.username),
	}])));
	const hideStaff = hidesStaff(ticket);

	const serialized = await Promise.all(messages.map(async message => {
		let content = {};
		try {
			content = JSON.parse(await decrypt(message.content));
		} catch {
			// unreadable (e.g. encrypted with another key)
		}
		let author = users.get(message.authorId) ?? {
			avatar: null,
			bot: false,
			displayName: null,
			id: message.authorId,
			roleColour: null,
			username: 'unknown',
		};
		if (hideStaff && author.id !== ticket.createdById && author.id !== ANONYMOUS_MEMBER.id && !author.bot) author = STAFF_AUTHOR;
		return {
			attachments: (content.attachments ?? []).map(a => ({
				contentType: a.contentType ?? null,
				name: a.name,
				size: a.size ?? null,
				url: a.url,
			})),
			author,
			// layout components (Components V2) carry the text of bot messages that have no content or embeds, e.g. the
			// opening message; embeds were saved as discord.js objects (`{ data }`)
			components: normaliseComponents(content.components),
			content: content.content ?? '',
			createdAt: message.createdAt,
			deleted: message.deleted,
			editedAt: content.editedAt ?? null,
			embeds: normaliseEmbeds(content.embeds),
			id: message.id,
			viaWeb: Boolean(content.viaWeb),
		};
	}));
	await refreshAttachments(client, serialized.flatMap(m => m.attachments));
	return serialized;
}

/**
 * A per-user sliding window rate limit for replies.
 */
class RateLimit {
	/**
	 * @param {number} limit
	 * @param {number} window in ms
	 */
	constructor(limit, window) {
		this.limit = limit;
		this.window = window;
		/** @type {Map<string, number[]>} */
		this.hits = new Map();
	}

	/**
	 * @param {string} key
	 * @param {number} [now]
	 * @returns {boolean} whether the request is allowed (and counted)
	 */
	take(key, now = Date.now()) {
		const recent = (this.hits.get(key) ?? []).filter(t => t > now - this.window);
		if (recent.length >= this.limit) {
			this.hits.set(key, recent);
			return false;
		}
		recent.push(now);
		this.hits.set(key, recent);
		if (this.hits.size > 10_000) {
			for (const [k, times] of this.hits) if (!times.some(t => t > now - this.window)) this.hits.delete(k);
		}
		return true;
	}
}

/**
 * Cookie-authenticated requests that change something must come from the portal (CSRF protection).
 * Requests that use an `Authorization` header (API keys) can't be forged by another site, so they're allowed.
 * @param {import('fastify').FastifyRequest} req
 * @returns {string|null} an error message, or null if the request is allowed
 */
function checkWriteRequest(req) {
	if (!String(req.headers['content-type'] ?? '').toLowerCase().startsWith('application/json')) return 'Content-Type must be application/json.';
	if (req.headers.authorization) return null;
	let expected;
	try {
		expected = new URL(process.env.HTTP_EXTERNAL).origin;
	} catch {
		return 'HTTP_EXTERNAL is not set, so cookie-authenticated requests can\'t be checked.';
	}
	if (req.headers.origin !== expected) return 'The request must come from the portal.';
	return null;
}

module.exports = {
	ANONYMOUS_MEMBER,
	RateLimit,
	STAFF_AUTHOR,
	addMessageCounts,
	canStillView,
	canView,
	checkWriteRequest,
	findViewableTicket,
	getPermissions,
	getPortalEvents,
	getPortalStreams,
	getUsers,
	getViewer,
	isExpired,
	isOwner,
	isTicketStaff,
	refreshAttachments,
	serializeCategory,
	serializeMessages,
	serializeTicket,
	viewableWhere,
};
