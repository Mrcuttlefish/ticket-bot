/**
 * Superusers (the `SUPER` environment variable): Discord users who count as staff and rank above the owner in every
 * server the bot is in. New installs have none. Older versions made upstream's developer a superuser by default, and
 * that ID is still in many `.env` files, so the bot names its superusers when it starts.
 */

const SNOWFLAKE = /^\d{17,20}$/;

// upstream's developer, the default in older versions' .env file, docker-compose.yml and panel eggs
const OLD_DEFAULT = '319467558166069248';

/**
 * @param {string | undefined} value comma-separated Discord user IDs
 * @returns {string[]}
 */
function parseSupers(value) {
	return [...new Set(String(value ?? '').split(',').map(id => id.trim()).filter(Boolean))];
}

/**
 * Log a warning that names every superuser, so one nobody chose doesn't go unnoticed.
 * @param {import('../client')} client
 * @returns {Promise<string[]>} the warnings that were logged
 */
async function warnAboutSupers(client) {
	const ids = client.supers ?? [];
	if (ids.length === 0) return [];
	const names = await Promise.all(ids.map(async id => {
		if (!SNOWFLAKE.test(id)) return `"${id}" (not a Discord user ID)`;
		const user = await client.users.fetch(id).catch(() => null);
		return user ? `${user.tag} (${id})` : `${id} (unknown user)`;
	}));
	const warnings = [
		`SUPER makes ${names.join(', ')} ${ids.length === 1 ? 'a superuser' : 'superusers'}. Superusers count as staff and rank ` +
		'above the owner in every server the bot is in: they can read every ticket, export or replace a server\'s data, and ' +
		'change its settings. Remove anyone you don\'t trust with that from SUPER.',
	];
	if (ids.includes(OLD_DEFAULT)) {
		warnings.push(
			`${OLD_DEFAULT} is upstream's developer, whom older versions made a superuser by default. Remove the ID from ` +
			'SUPER unless you want them to have this access.',
		);
	}
	for (const warning of warnings) client.log.warn('%s', warning);
	return warnings;
}

module.exports = {
	OLD_DEFAULT,
	parseSupers,
	warnAboutSupers,
};
