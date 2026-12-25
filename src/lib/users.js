const {
	ApplicationCommandPermissionType,
	PermissionsBitField,
} = require('discord.js');
const {
	PERMISSIONS, readDashboardRoles,
} = require('./dashboard-permissions');
const { ticketMembers } = require('./tickets/access');

/**
 *
 * @param {import("discord.js").Client} client
 * @param {string} userId
 * @returns {Promise<Collection<import("discord.js").Guild>}
 */
module.exports.getCommonGuilds = (client, userId) => client.guilds.cache.filter(guild => guild.members.cache.has(userId));

/**
 * @param {import("discord.js").Guild} guild
 * @returns {Promise<string[]>}
 */
const updateStaffRoles = async guild => {
	const { categories } = await guild.client.prisma.guild.findUnique({
		select: { categories: { select: { staffRoles: true } } },
		where: { id: guild.id },
	});
	const staffRoles = [
		...new Set(
			categories.reduce((acc, c) => {
				acc.push(...c.staffRoles);
				return acc;
			}, []),
		),
	];
	await guild.client.keyv.set(`cache/guild-staff:${guild.id}`, staffRoles);
	return staffRoles;
};

module.exports.updateStaffRoles = updateStaffRoles;

/**
 * @param {import("discord.js").Guild} guild
 * @param {string} token
 * @param {string[]} [staffRoles]
 * @returns {Promise<any>}
 */
const updateCommandPermissions = async (guild, token, staffRoles) => {
	const client = guild.client;
	staffRoles ??= await updateStaffRoles(guild);
	return Promise.all([
		'Create ticket for user',
		'anonymous',
		'claim',
		'force-close',
		'move',
		'priority',
		'release',
	].map(async name => {
		const command = client.application.commands.cache.find(cmd => cmd.name === name);
		if (!command) return;
		// `set` replaces every override, so keep the ones admins added themselves (upstream #537):
		// user and channel overrides, and role denials (role allows are managed here via staff roles)
		let existing = [];
		try {
			existing = await client.application.commands.permissions.fetch({
				command,
				guild,
			});
		} catch {
			// no overrides yet
		}
		const custom = existing.filter(p =>
			p.id !== guild.id &&
			!staffRoles.includes(p.id) &&
			(p.type !== ApplicationCommandPermissionType.Role || p.permission === false),
		);
		return client.application.commands.permissions.set({
			command,
			guild,
			permissions: [
				{
					id: guild.id, // @everyone
					permission: false,
					type: ApplicationCommandPermissionType.Role,
				},
				...staffRoles.map(id => ({
					id,
					permission: true,
					type: ApplicationCommandPermissionType.Role,
				})),
				...custom.map(({
					id, permission, type,
				}) => ({
					id,
					permission,
					type,
				})),
			].slice(0, 100), // Discord's limit
			token,
		});
	}))
		.then(() => client.log.success('Updated application command permissions in "%s"', guild.name))
		.catch(error => client.log.error(error));
};

module.exports.updateCommandPermissions = updateCommandPermissions;

/**
 *
 * @param {import("discord.js").Guild} guild
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
module.exports.isStaff = async (guild, userId) => {
	/** @type {import("client")} */
	const client = guild.client;
	if (client.supers.includes(userId)) return true;
	try {
		const guildMember = guild.members.cache.get(userId) || await guild.members.fetch(userId);
		if (guildMember.permissions.has(PermissionsBitField.Flags.ManageGuild)) return true;
		const staffRoles = await client.keyv.get(`cache/guild-staff:${guild.id}`) || await updateStaffRoles(guild);
		return staffRoles.some(r => guildMember.roles.cache.has(r));
	} catch {
		return false;
	}
};

/**
 * Whether any staff who can see a ticket are online.
 * @param {import("discord.js").GuildTextBasedChannel} channel
 * @returns {Promise<boolean>}
 */
module.exports.isStaffOnline = async channel => {
	for (const member of await ticketMembers(channel)) {
		// the presence is checked first, because it's much cheaper
		if (member.user.bot || !member.presence || member.presence.status === 'offline') continue;
		if (await module.exports.isStaff(channel.guild, member.id)) return true;
	}
	return false;
};

/**
 *
 * @param {import("discord.js")} member
 * @returns {Promise<number>}
 * 	- `4` = OPERATOR (SUPER)
 *  - `3` = GUILD_OWNER
 *  - `2` = GUILD_ADMIN
 *  - `1` = GUILD_STAFF
 *  - `0` = GUILD_MEMBER
 *  - `-1` = NONE (NOT A MEMBER)
 */
module.exports.getPrivilegeLevel = async member => {
	if (!member) return -1;
	else if (member.guild.client.supers.includes(member.id)) return 4;
	else if (member.guild.ownerId === member.id) return 3;
	else if (member.permissions.has(PermissionsBitField.Flags.ManageGuild)) return 2;
	else if (await this.isStaff(member.guild, member.id)) return 1;
	else return 0;
};

/**
 * What a member's dashboard roles (`guild.dashboardRoles`) let them do in the dashboard without Manage Server: the
 * permissions of all their roles together (see dashboard-permissions.js), or none. Settings only: they can't read
 * tickets or statistics through the admin API, choose staff roles, delete a category that has tickets, export or
 * import (owner only), reset the server's data, or change the dashboard roles themselves.
 * @param {import("discord.js").GuildMember} member
 * @returns {Promise<string[]>}
 */
module.exports.getDashboardPermissions = async member => {
	if (!member) return [];
	const { guild } = member;
	const settings = await guild.client.prisma.guild.findUnique({
		select: { dashboardRoles: true },
		where: { id: guild.id },
	});
	const roles = readDashboardRoles(settings?.dashboardRoles, id => id !== guild.id && member.roles.cache.has(id));
	return PERMISSIONS.filter(permission => roles.some(role => role.permissions.includes(permission)));
};
