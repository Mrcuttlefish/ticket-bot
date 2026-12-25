/**
 * What the dashboard's API returns for polls. Anonymous polls never include who voted or who made the poll, and
 * results that are hidden until the poll closes are hidden here too.
 */

const { showResults } = require('./message');

/**
 * @param {import('client')} client
 * @param {import('discord.js').Guild} guild
 * @param {string} userId
 */
async function describeUser(client, guild, userId) {
	const member = guild.members.cache.get(userId) ?? await guild.members.fetch(userId).catch(() => null);
	const user = member?.user ?? client.users?.cache.get(userId);
	return {
		avatar: user?.displayAvatarURL?.() ?? null,
		displayName: member?.displayName ?? user?.globalName ?? user?.username ?? null,
		id: userId,
	};
}

/**
 * @param {import('client')} client
 * @param {import('discord.js').Guild} guild
 * @param {object[]} polls
 */
async function presentPolls(client, guild, polls) {
	const tallies = await client.polls.tally(polls);
	return await Promise.all(polls.map(async poll => {
		const tally = tallies.get(poll.id);
		const visible = showResults(poll);
		return {
			anonymous: poll.anonymous,
			channel: {
				id: poll.channelId,
				name: guild.channels.cache.get(poll.channelId)?.name ?? null,
			},
			closedAt: poll.closedAt,
			closesAt: poll.closesAt,
			createdAt: poll.createdAt,
			createdBy: poll.anonymous ? null : await describeUser(client, guild, poll.createdById),
			id: poll.id,
			maxChoices: poll.maxChoices,
			options: poll.options.map((label, i) => ({
				label,
				votes: visible ? tally.counts[i] : null,
			})),
			question: poll.question,
			results: poll.results,
			url: poll.messageId ? `https://discord.com/channels/${guild.id}/${poll.channelId}/${poll.messageId}` : null,
			voters: tally.voters,
		};
	}));
}

module.exports = {
	describeUser,
	presentPolls,
};
