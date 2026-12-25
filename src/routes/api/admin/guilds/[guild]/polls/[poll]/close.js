const { presentPolls } = require('../../../../../../../lib/polls/api');

module.exports.post = fastify => ({
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const guild = client.guilds.cache.get(req.params.guild);
		const poll = await client.polls.get(guild.id, req.params.poll);
		if (!poll) {
			return res.code(404).send({
				error: 'Not Found',
				message: 'The poll could not be found.',
				statusCode: 404,
			});
		}
		const closed = await client.polls.close(poll, req.user.id) ?? await client.polls.get(guild.id, poll.id);
		return (await presentPolls(client, guild, [closed]))[0];
	},
	onRequest: [fastify.authenticate, fastify.canManage('polls')],
});
