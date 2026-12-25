const { logAdminEvent } = require('../../../../../../lib/logging');
const {
	updateCommandPermissions,
	updateStaffRoles,
} = require('../../../../../../lib/users');
const emoji = require('node-emoji');
const { ChannelType: { GuildCategory } } = require('discord.js');
const ms = require('ms');
const { sanitizeCategory } = require('../../../../../../lib/validation');
const { checkCategoryRefs } = require('../../../../../../lib/category-refs');
const { checkCreatorRoles } = require('../../../../../../lib/tickets/lifecycle');
const {
	TICKET_ACCESS_REFUSED, changedTicketAccess,
} = require('../../../../../../lib/dashboard-roles');
const {
	getAverageTimes, getAverageRating,
} = require('../../../../../../lib/stats');

module.exports.get = fastify => ({
	handler: async req => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;

		let { categories } = await client.prisma.guild.findUnique({
			select: {
				categories: {
					select: {
						createdAt: true,
						description: true,
						discordCategory: true,
						emoji: true,
						id: true,
						image: true,
						name: true,
						requiredRoles: true,
						staffRoles: true,
						tickets: {
							select: {
								closedAt: true,
								createdAt: true,
							    feedback: { select: { rating: true } },
								firstResponseAt: true,
							},
							where: {
								firstResponseAt: { not: null },
								open: false,
							},
						},
					},
				},
			},
			where: { id: req.params.guild },
		});

		categories = await Promise.all(
			categories.map(async category => {
				const {
					avgResolutionTime,
					avgResponseTime,
				} = await getAverageTimes(category.tickets);
				const avgRating = await getAverageRating(category.tickets);
				category = {
					...category,
					// dashboard roles are for settings only, without statistics (see users.js getDashboardPermissions)
					stats: req.viaDashboardRole
						? undefined
						: {
							avgRating: avgRating.toFixed(1),
							avgResolutionTime: ms(avgResolutionTime),
							avgResponseTime: ms(avgResponseTime),
						},
				};
				delete category.tickets;
				return category;
			}),
		);

		return categories;
	},
	// panels are made of categories
	onRequest: [fastify.authenticate, fastify.canManage('categories', 'panels')],
});

module.exports.post = fastify => ({
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;

		const guild = client.guilds.cache.get(req.params.guild);
		// only known fields; prevents nested relation writes and foreign key changes
		const {
			data,
			questions,
		} = sanitizeCategory(req.body);
		data.staffRoles ??= [];
		// staff roles decide who can read and handle tickets, so only Manage Server can choose them
		if (req.viaDashboardRole && data.staffRoles.length) {
			return res.code(403).send({
				error: 'Forbidden',
				message: 'You need the Manage Server permission to choose staff roles.',
				statusCode: 403,
			});
		}
		const user = await client.users.fetch(req.user.id);
		const allow = ['ViewChannel', 'ReadMessageHistory', 'SendMessages', 'EmbedLinks', 'AttachFiles'];

		// drop roles that aren't in this server and reject Discord categories from other servers
		checkCategoryRefs(guild, data, id => client.channels.cache.get(id));
		// a category made with a dashboard role pings no one and has channel tickets (see the update route)
		if (req.viaDashboardRole && changedTicketAccess(data, null, id => guild.roles.cache.has(id)).length) {
			return res.code(403).send({
				error: 'Forbidden',
				message: TICKET_ACCESS_REFUSED,
				statusCode: 403,
			});
		}
		if (data.creatorRoles && Object.keys(data.creatorRoles).length) {
			checkCreatorRoles(guild, await guild.members.fetch(req.user.id), data.creatorRoles);
		}

		if (!data.discordCategory) {
			let name = data.name;
			if (emoji.hasEmoji(data.emoji)) name = `${emoji.get(data.emoji)} ${name}`;
			const channel = await guild.channels.create({
				name,
				permissionOverwrites: [
					...[
						{
							deny: ['ViewChannel'],
							id: guild.roles.everyone,
						},
						{
							allow: allow,
							id: client.user.id,
						},
					],
					...data.staffRoles.map(id => ({
						allow: allow,
						id,
					})),
				],
				position: 1,
				reason: `Tickets category created by ${user.tag}`,
				type: GuildCategory,
			});
			data.discordCategory = channel.id;
		}

		data.channelName ||= 'ticket-{num}'; // not ??=, expect empty string

		const category = await client.prisma.category.create({
			data: {
				...data,
				guild: { connect: { id: guild.id } },
				questions: {
					createMany: {
						data: (questions ?? []).map(q => {
							delete q.id; // let the database generate IDs
							return q;
						}),
					},
				},
			},
		});

		// update caches
		await client.tickets.getCategory(category.id, true);
		const staffRoles = await updateStaffRoles(guild);

		if (req.user.accessToken) {
			updateCommandPermissions(guild, req.user.accessToken, staffRoles);
		}

		logAdminEvent(client, {
			action: 'create',
			guildId: guild.id,
			target: {
				id: category.id,
				name: category.name,
				type: 'category',
			},
			userId: req.user.id,
		});

		return category;
	},
	onRequest: [fastify.authenticate, fastify.canManage('categories')],
});
