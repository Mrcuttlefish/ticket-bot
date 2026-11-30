/**
 * What dashboard roles can't change. Members with one of a server's dashboard roles can use the settings dashboard
 * without Manage Server, but nothing that would let them read tickets (see users.js hasDashboardRole and the routes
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

module.exports = {
	DESTINATIONS,
	changedDestinations,
};
