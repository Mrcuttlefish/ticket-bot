/**
 * What dashboard roles can't change. Members with one of a server's dashboard roles can use the settings dashboard
 * without Manage Server, but nothing that would let them read tickets (see users.js getDashboardPermissions and the routes
 * that check `req.viaDashboardRole`).
 */

const { MASK } = require('./webhook-secret');

/**
 * Settings that decide where tickets go when they close or change: the transcript channel and DMs, the log channel and
 * the events it leaves out, and the webhook. Pointing one at a channel or server you control sends you every ticket, so
 * only Manage Server can change them (Aidan's decision on the second review).
 */
const DESTINATIONS = ['logChannel', 'logExclude', 'transcriptChannel', 'transcriptDm', 'webhookSecret', 'webhookUrl'];

const normaliseUrl = url => {
	if (!url) return null;
	try {
		return new URL(url).href;
	} catch {
		return url;
	}
};

const unchanged = {
	logExclude: (value, saved) => [...new Set(value)].sort().join() === [...new Set(saved ?? [])].sort().join(),
	transcriptDm: (value, saved) => Boolean(value) === Boolean(saved),
	// the secret is never sent back: the mask means "keep it", and anything else replaces or removes it
	webhookSecret: (value, saved) => value === MASK || (!value && !saved),
	webhookUrl: (value, saved) => normaliseUrl(value) === normaliseUrl(saved),
};
const same = (value, saved) => (value || null) === (saved || null);

/**
 * The dashboard sends every setting when it saves, so only the ones that change count.
 * @param {object} data a sanitised settings update (before the webhook secret is prepared)
 * @param {object | null} saved the server's settings as they are
 * @returns {string[]} the fields in `DESTINATIONS` that the update changes
 */
function changedDestinations(data, saved) {
	return DESTINATIONS.filter(field => data[field] !== undefined && !(unchanged[field] ?? same)(data[field], saved?.[field]));
}

/**
 * Category settings that decide who's added to thread tickets, and where tickets are created. In a thread ticket, a
 * role mention adds the role's members who can see the channel, so ping roles work like staff roles there, and members
 * with Manage Threads in the thread channel can see every ticket in it. So only Manage Server can change them.
 */
const TICKET_ACCESS = ['channelType', 'pingRoleRules', 'pingRoles', 'threadParent'];
const TICKET_ACCESS_REFUSED = 'You need the Manage Server permission to change ping roles, ping rules, the ticket type or the thread channel.';

/**
 * Who's pinged, and where tickets go, can only change with Manage Server. Roles that were deleted from the server
 * don't count (checkCategoryRefs drops them from updates).
 * @param {object} data a sanitised category update, after checkCategoryRefs
 * @param {object | null} saved the category as it is, or null for a new category
 * @param {(id: string) => boolean} hasRole whether a role is still in the server
 * @returns {string[]} the fields in `TICKET_ACCESS` that the update changes
 */
function changedTicketAccess(data, saved, hasRole) {
	const roles = ids => [...new Set((ids ?? []).filter(hasRole))].sort().join();
	const rules = list => (list ?? [])
		.map(rule => `${roles(rule.roles)}>${roles(rule.ping)}`)
		.filter(rule => !rule.startsWith('>'))
		.sort()
		.join('|');
	const unchangedAccess = {
		channelType: (value, before) => (value ?? 'CHANNEL') === (before ?? 'CHANNEL'),
		pingRoleRules: (value, before) => rules(value) === rules(before),
		pingRoles: (value, before) => roles(value) === roles(before),
		threadParent: same,
	};
	return TICKET_ACCESS.filter(field => data[field] !== undefined && !unchangedAccess[field](data[field], saved?.[field]));
}

module.exports = {
	DESTINATIONS,
	TICKET_ACCESS,
	TICKET_ACCESS_REFUSED,
	changedDestinations,
	changedTicketAccess,
};
