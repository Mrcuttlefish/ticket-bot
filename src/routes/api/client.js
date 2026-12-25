/* eslint-disable no-underscore-dangle */

const ms = require('ms');
const pkg = require('../../../package.json');
const { getAverages } = require('../../lib/averages');

module.exports.get = () => ({
	handler: async req => {
		/** @type {import("client")} */
		const client = req.routeOptions.config.client;
		const cacheKey = 'cache/stats/client';
		let cached = await client.keyv.get(cacheKey);
		if (!cached) {
			const [
				categories,
				tags,
				tickets,
				{
					avgRating, avgResolutionTime, avgResponseTime,
				},
				users,
			] = await Promise.all([
				client.prisma.category.count(),
				client.prisma.tag.count(),
				client.prisma.ticket.count(),
				getAverages(client.prisma),
				client.prisma.user.aggregate({
					_count: true,
					_sum: { messageCount: true },
				}),
			]);

			cached = {
				avatar: client.user.avatarURL(),
				discriminator: client.user.discriminator,
				id: client.user.id,
				public: (process.env.PUBLIC_BOT === 'true'),
				stats: {
					activatedUsers: users._count,
					archivedMessages: users._sum.messageCount,
					avgRating: avgRating.toFixed(1),
					avgResolutionTime: ms(avgResolutionTime),
					avgResponseTime: ms(avgResponseTime),
					categories,
					guilds: client.guilds.cache.size,
					members: client.guilds.cache.reduce((total, g) => total + g.memberCount, 0),
					tags,
					tickets,
				},
				username: client.user.username,
				version: pkg.version,
			};
			await client.keyv.set(cacheKey, cached, ms('15m'));
		}
		return cached;
	},
});
