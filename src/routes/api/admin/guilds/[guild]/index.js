const { findOrCreateGuild } = require('../../../../../lib/guild-settings');
const {
	findCached, forgetGuildData,
} = require('../../../../../lib/guild-cache');
const {
	TRANSACTION, keepIdentities,
} = require('../../../../../lib/identity-records');
const { updateStaffRoles } = require('../../../../../lib/users');
/* eslint-disable no-underscore-dangle */
const { logAdminEvent } = require('../../../../../lib/logging.js');
const { iconURL } = require('../../../../../lib/misc');
const { PERMISSIONS } = require('../../../../../lib/dashboard-permissions');
const { getAverages } = require('../../../../../lib/averages');
const ms = require('ms');

module.exports.delete = fastify => ({
	handler: async req => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const id = req.params.guild;
		const cached = await findCached(client, { guildId: id });
		await client.prisma.$transaction(async tx => {
			await keepIdentities(tx, {
				deletedById: req.user.id,
				guildId: id,
				polls: true,
			});
			await tx.guild.delete({ where: { id } });
			await tx.guild.create({ data: { id } });
		}, TRANSACTION);
		// the old staff roles must stop working straight away
		await updateStaffRoles(client.guilds.cache.get(id));
		await forgetGuildData(client, id, cached);
		logAdminEvent(client, {
			action: 'delete',
			guildId: id,
			target: {
				id,
				name: client.guilds.cache.get(id),
				type: 'settings',
			},
			userId: req.user.id,
		});
		return true;
	},
	onRequest: [fastify.authenticate, fastify.isManager],
});

module.exports.get = fastify => ({
	handler: async req => {
		/** @type {import("client")} */
		const client = req.routeOptions.config.client;
		const id = req.params.guild;
		const cacheKey = `cache/stats/guild:${id}`;
		let cached = await client.keyv.get(cacheKey);

		if (!cached) {
			const guild = client.guilds.cache.get(id);
			const settings = await findOrCreateGuild(client, id);
			const [
				categories,
				tags,
				tickets,
				{
					avgRating, avgResolutionTime, avgResponseTime,
				},
			] = await Promise.all([
				client.prisma.category.findMany({
					select: {
						_count: { select: { tickets: true } },
						id: true,
						name: true,
					},
					where: { guildId: id },
				}),
				client.prisma.tag.count({ where: { guildId: id } }),
				client.prisma.ticket.count({ where: { guildId: id } }),
				getAverages(client.prisma, { guildId: id }),
			]);

			cached = {
				createdAt: settings.createdAt,
				id: guild.id,
				logo: iconURL(guild),
				name: guild.name,
				stats: {
					avgRating: avgRating.toFixed(1),
					avgResolutionTime: ms(avgResolutionTime),
					avgResponseTime: ms(avgResponseTime),
					categories: categories.map(c => ({
						id: c.id,
						name: c.name,
						tickets: c._count.tickets,
					})),
					tags,
					tickets,
				},
			};
			await client.keyv.set(cacheKey, cached, ms('5m'));
		}

		const guild = client.guilds.cache.get(id);
		return {
			...cached,
			// not cached (they depend on the viewer, and ownership can change); the dashboard only offers export and
			// import to those who can use them (see the isOwner hook)
			canManageData: client.supers.includes(req.user.id) || guild?.ownerId === req.user.id,
			// the parts of the settings the viewer can use (all of them with Manage Server)
			dashboardPermissions: req.dashboardPermissions,
			ownerId: guild?.ownerId ?? null,
			// dashboard roles are for settings only: no ticket statistics (see users.js getDashboardPermissions)
			stats: req.viaDashboardRole
				? {
					categories: cached.stats.categories.map(category => ({
						id: category.id,
						name: category.name,
					})),
					tags: cached.stats.tags,
				}
				: cached.stats,
			// signed in with a dashboard role rather than Manage Server: no resetting or changing dashboard roles
			viaDashboardRole: req.viaDashboardRole === true,
		};
	},
	onRequest: [fastify.authenticate, fastify.canManage(...PERMISSIONS)],
});
