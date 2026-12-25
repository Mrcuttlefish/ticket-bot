/**
 * What each of a server's dashboard roles (`guild.dashboardRoles`) can do in the dashboard. Stored as
 * `[{ id, permissions }]`. Before permissions were added it was a list of role IDs that could change every setting,
 * and servers (and exports) that still have one keep that access.
 *
 * A permission opens a part of the settings, nothing more: dashboard roles never read tickets or statistics, and
 * lib/dashboard-roles.js lists the settings that stay with Manage Server whatever permissions a role has.
 */

const PERMISSIONS = ['general', 'categories', 'panels', 'tags', 'polls', 'history'];

// what a role stored as just an ID can do. Don't add new permissions here: nobody chose to give them to these roles
const LEGACY_PERMISSIONS = ['general', 'categories', 'panels', 'tags', 'history'];

/**
 * @typedef {{ id: string, permissions: string[] }} DashboardRole
 */

/**
 * Read the stored dashboard roles, in either format. Anything that isn't recognised gives no access.
 * @param {unknown} stored
 * @param {(id: string) => boolean} [hasRole] leave out roles this returns false for
 * @returns {DashboardRole[]}
 */
function readDashboardRoles(stored, hasRole = () => true) {
	if (!Array.isArray(stored)) return [];
	const roles = new Map();
	for (const entry of stored) {
		const id = typeof entry === 'string' ? entry : entry?.id;
		if (typeof id !== 'string' || !hasRole(id)) continue;
		const granted = typeof entry === 'string' ? LEGACY_PERMISSIONS : entry.permissions;
		if (!Array.isArray(granted)) continue;
		const all = new Set([...(roles.get(id) ?? []), ...granted]);
		const permissions = PERMISSIONS.filter(permission => all.has(permission));
		if (permissions.length) roles.set(id, permissions);
	}
	return [...roles].map(([id, permissions]) => ({
		id,
		permissions,
	}));
}

/**
 * Whether two lists give the same roles the same permissions, in any order.
 * @param {DashboardRole[]} a
 * @param {DashboardRole[]} b
 * @returns {boolean}
 */
function sameDashboardRoles(a, b) {
	const key = roles => roles.map(({
		id, permissions,
	}) => `${id}:${[...permissions].sort()}`).sort().join(';');
	return key(a) === key(b);
}

/**
 * Whether a role can be a dashboard role: it must be in the server, and not @everyone.
 * @param {import("discord.js").Guild} guild
 * @returns {(id: string) => boolean}
 */
const canBeDashboardRole = guild => id => id !== guild.id && guild.roles.cache.has(id);

/**
 * One line per role, for the log channel and the change history.
 * @param {DashboardRole[]} roles
 * @param {import("discord.js").Guild} guild
 * @returns {string[]}
 */
const describeDashboardRoles = (roles, guild) => roles.map(({
	id, permissions,
}) => `${guild.roles.cache.get(id)?.name ?? 'unknown role'} (${id}): ${permissions.join(', ')}`);

module.exports = {
	PERMISSIONS,
	canBeDashboardRole,
	describeDashboardRoles,
	readDashboardRoles,
	sameDashboardRoles,
};
