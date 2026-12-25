const {
	describeUser, presentPolls,
} = require('../../../../../../../lib/polls/api');

const notFound = res => res.code(404).send({
	error: 'Not Found',
	message: 'The poll could not be found.',
	statusCode: 404,
});

/** Hides the poll and deletes its message; its votes are kept (see lib/polls/manager.js) */
module.exports.delete = fastify => ({
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const poll = await client.polls.get(req.params.guild, req.params.poll);
		if (!poll) return notFound(res);
		await client.polls.delete(poll, req.user.id);
		return true;
	},
	onRequest: [fastify.authenticate, fastify.canManage('polls')],
});

/** One poll, with who voted for each option (`voterList`, null if the poll is anonymous or its results are hidden) */
module.exports.get = fastify => ({
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const guild = client.guilds.cache.get(req.params.guild);
		const poll = await client.polls.get(guild.id, req.params.poll);
		if (!poll) return notFound(res);
		const [data] = await presentPolls(client, guild, [poll]);
		const voters = await client.polls.voters(poll);
		return {
			...data,
			voterList: voters && await Promise.all(voters.map(ids => Promise.all(ids.map(id => describeUser(client, guild, id))))),
		};
	},
	onRequest: [fastify.authenticate, fastify.canManage('polls')],
});
