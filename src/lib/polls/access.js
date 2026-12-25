const { PermissionFlagsBits } = require('discord.js');

/**
 * Polls can be closed and deleted by whoever made them, and by members with Manage Server.
 * @param {import('client')} client
 * @param {import('discord.js').GuildMember} member
 * @param {{ createdById: string }} poll
 * @returns {boolean}
 */
const canManagePoll = (client, member, poll) =>
	poll.createdById === member.id ||
	client.supers.includes(member.id) ||
	member.permissions.has(PermissionFlagsBits.ManageGuild);

module.exports = { canManagePoll };
