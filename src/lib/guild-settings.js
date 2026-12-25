/**
 * A short-lived cache of servers' settings, for code that runs on every message. Every write made through the bot's
 * Prisma client clears it (see prisma.js), so changes in the dashboard apply straight away; the time limit is only
 * for changes made to the database by something else.
 */

const TTL = 60_000;

/** @type {Map<string, { expiresAt: number, settings: import('@prisma/client').Guild }>} */
const cache = new Map();
let version = 0;

/** Forget every server's settings. Changes are rare, so there's no need to work out which server changed. */
function forgetGuildSettings() {
	version++;
	cache.clear();
}

/**
 * @param {import('client')} client
 * @param {string} id
 * @returns {Promise<Readonly<import('@prisma/client').Guild> | null>} shared, so don't change it
 */
async function getGuildSettings(client, id) {
	const cached = cache.get(id);
	if (cached && cached.expiresAt > Date.now()) return cached.settings;
	const loading = version;
	const settings = await client.prisma.guild.findUnique({ where: { id } });
	// don't keep what was read if something changed in the meantime
	if (settings && loading === version) {
		cache.set(id, {
			expiresAt: Date.now() + TTL,
			settings: Object.freeze(settings),
		});
	}
	return settings;
}

module.exports = {
	forgetGuildSettings,
	getGuildSettings,
};
