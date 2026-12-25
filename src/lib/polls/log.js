const { EmbedBuilder } = require('discord.js');
const {
	guildChannel, isLogged,
} = require('../logging');

const COLOURS = {
	close: 'DarkAqua',
	create: 'Aqua',
	delete: 'DarkRed',
};

/**
 * Post in the server's log channel that someone created, closed or deleted a poll. For anonymous polls, they're
 * "Staff"; the real name is only in the database and the bot's own log.
 * @param {import("client")} client
 * @param {object} details
 * @param {'close' | 'create' | 'delete'} details.action
 * @param {object} details.poll
 * @param {string} details.userId
 */
async function logPollEvent(client, {
	action, poll, userId,
}) {
	const settings = await client.prisma.guild.findUnique({
		select: {
			locale: true,
			logChannel: true,
			logExclude: true,
		},
		where: { id: poll.guildId },
	});
	if (!settings?.logChannel || !isLogged(settings.logExclude, 'poll')) return;
	const channel = guildChannel(client, poll.guildId, settings.logChannel);
	if (!channel) return;
	const getMessage = client.i18n.getLocale(settings.locale);
	const url = `https://discord.com/channels/${poll.guildId}/${poll.channelId}/${poll.messageId}`;
	await channel.send({
		allowedMentions: { parse: [] },
		embeds: [
			new EmbedBuilder()
				.setColor(COLOURS[action])
				.setTitle(getMessage(`log.poll.title.${action}`))
				.setDescription(getMessage(`log.poll.description.${action}`, { user: poll.anonymous ? getMessage('ticket.anonymous.staff') : `<@${userId}>` }))
				.addFields({
					name: getMessage('log.poll.poll'),
					value: action === 'delete' ? poll.question : `[${poll.question.replace(/[[\]]/g, '')}](${url})`,
				}),
		],
	});
}

module.exports = { logPollEvent };
