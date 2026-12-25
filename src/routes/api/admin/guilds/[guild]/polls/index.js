const { presentPolls } = require('../../../../../../lib/polls/api');

/** The server's polls, newest first. Page with `before` (the `next` of the previous page). */
module.exports.get = fastify => ({
	handler: async req => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const guild = client.guilds.cache.get(req.params.guild);
		const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 25, 1), 50);
		const before = req.query.before ? new Date(String(req.query.before)) : null;
		const polls = await client.prisma.poll.findMany({
			orderBy: { createdAt: 'desc' },
			take: limit + 1,
			where: {
				deletedAt: null,
				guildId: guild.id,
				...(before && !Number.isNaN(before.getTime()) && { createdAt: { lt: before } }),
			},
		});
		return {
			next: polls.length > limit ? polls[limit - 1].createdAt : null,
			polls: await presentPolls(client, guild, polls.slice(0, limit)),
		};
	},
	onRequest: [fastify.authenticate, fastify.canManage('polls')],
});

module.exports.post = fastify => ({
	handler: async req => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const guild = client.guilds.cache.get(req.params.guild);
		const poll = await client.polls.create({
			input: req.body,
			member: await guild.members.fetch(req.user.id),
		});
		return (await presentPolls(client, guild, [poll]))[0];
	},
	onRequest: [fastify.authenticate, fastify.canManage('polls')],
});
