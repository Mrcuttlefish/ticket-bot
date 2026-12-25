const { logAdminEvent } = require('../../../../../../../lib/logging');
const { sanitizeCategory } = require('../../../../../../../lib/validation');
const {
	findCached, forgetCategories,
} = require('../../../../../../../lib/guild-cache');
const {
	TRANSACTION, keepIdentities,
} = require('../../../../../../../lib/identity-records');
const { checkCategoryRefs } = require('../../../../../../../lib/category-refs');
const { checkCreatorRoles } = require('../../../../../../../lib/tickets/lifecycle');
const {
	TICKET_ACCESS_REFUSED, changedTicketAccess,
} = require('../../../../../../../lib/dashboard-roles');
const {
	updateCommandPermissions,
	updateStaffRoles,
} = require('../../../../../../../lib/users');

module.exports.delete = fastify => ({
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const guild = client.guilds.cache.get(req.params.guild);
		const categoryId = Number(req.params.category);
		const original = categoryId && await client.prisma.category.findUnique({ where: { id: categoryId } });
		if (!original || original.guildId !== guild.id) return res.status(400).send(new Error('Bad Request'));
		// deleting a category deletes its tickets too, which dashboard roles can't do (like resetting the server)
		if (req.viaDashboardRole && await client.prisma.ticket.count({ where: { categoryId } })) {
			return res.code(403).send({
				error: 'Forbidden',
				message: 'You need the Manage Server permission to delete a category that has tickets.',
				statusCode: 403,
			});
		}
		const cached = await findCached(client, { id: categoryId });
		const category = await client.prisma.$transaction(async tx => {
			await keepIdentities(tx, {
				categoryId,
				deletedById: req.user.id,
				guildId: guild.id,
			});
			return await tx.category.delete({ where: { id: categoryId } });
		}, TRANSACTION);
		await forgetCategories(client, cached);

		const staffRoles = await updateStaffRoles(guild);

		if (req.user.accessToken && original.staffRoles?.length > 0) {
			updateCommandPermissions(guild, req.user.accessToken, staffRoles);
		}

		logAdminEvent(client, {
			action: 'delete',
			guildId: req.params.guild,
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

module.exports.get = fastify => ({
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const guildId = req.params.guild;
		const categoryId = Number(req.params.category);
		const category = await client.prisma.category.findUnique({
			include: {
				questions: {
					select: {
						// createdAt: true,
						id: true,
						label: true,
						maxLength: true,
						minLength: true,
						options: true,
						order: true,
						placeholder: true,
						required: true,
						style: true,
						type: true,
						value: true,
					},
				},
			},
			where: { id: categoryId },
		});

		if (!category || category.guildId !== guildId) return res.status(400).send(new Error('Bad Request'));

		return category;
	},
	onRequest: [fastify.authenticate, fastify.canManage('categories')],
});

module.exports.patch = fastify => ({
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const guildId = req.params.guild;
		const categoryId = Number(req.params.category);
		/** @type {import('discord.js').Guild} */
		const guild = client.guilds.cache.get(req.params.guild);
		// only known fields; prevents nested relation writes and foreign key changes
		const {
			data,
			questions,
		} = sanitizeCategory(req.body);

		// drop roles that aren't in this server and reject Discord categories from other servers
		checkCategoryRefs(guild, data, id => client.channels.cache.get(id));

		const select = {
			anonymous: true,
			anonymousCreator: true,
			archive: true,
			buttonLabel: true,
			buttonStyle: true,
			closedChannelName: true,
			closedLimit: true,
			closedMessage: true,
			creatorRoles: true,
			openDm: true,
			outOfHours: true,
			reopenedMessage: true,
			staffThread: true,
			workingHours: true,
			// Ticket Tool parity, P3
			automations: true,
			channelType: true,
			onCreatorLeave: true,
			threadParent: true,
			autoClose: true,
			blockedRoles: true,
			channelName: true,
			claimButton: true,
			claimedCategory: true,
			claimedChannelName: true,
			claimHide: true,
			claiming: true,
			claimReleaseLocked: true,
			claimTakeover: true,
			closeButton: true,
			cooldown: true,
			// createdAt: true,
			customTopic: true,
			description: true,
			discordCategory: true,
			emoji: true,
			enableFeedback: true,
			fallbackCategories: true,
			guildId: true,
			id: true,
			image: true,
			keepClosedFor: true,
			memberLimit: true,
			name: true,
			openingMessage: true,
			openingStyle: true,
			pingRoleRules: true,
			pingRoles: true,
			questions: {
				select: {
					// createdAt: true,
					id: true,
					label: true,
					maxLength: true,
					minLength: true,
					options: true,
					order: true,
					placeholder: true,
					required: true,
					style: true,
					type: true,
					value: true,
				},
			},
			ratelimit: true,
			requireTopic: true,
			requiredRoles: true,
			roleLimits: true,
			staleAfter: true,
			staffRoles: true,
			suggestTags: true,
			totalLimit: true,
		};

		const original = req.params.category && await client.prisma.category.findUnique({
			select,
			where: { id: categoryId },
		});

		if (!original || original.guildId !== guildId) return res.status(400).send(new Error('Bad Request'));

		// staff roles decide who can read and handle tickets, so only Manage Server can change them (roles that were
		// deleted from the server are dropped by checkCategoryRefs and don't count as a change)
		if (req.viaDashboardRole && data.staffRoles !== undefined &&
			[...new Set(data.staffRoles)].sort().join() !== [...new Set(original.staffRoles ?? [])].filter(id => guild.roles.cache.has(id)).sort().join()) {
			return res.code(403).send({
				error: 'Forbidden',
				message: 'You need the Manage Server permission to change staff roles.',
				statusCode: 403,
			});
		}
		// in thread tickets, pinged roles are added like staff roles, and the thread channel decides who else sees them
		if (req.viaDashboardRole && changedTicketAccess(data, original, id => guild.roles.cache.has(id)).length) {
			return res.code(403).send({
				error: 'Forbidden',
				message: TICKET_ACCESS_REFUSED,
				statusCode: 403,
			});
		}

		// creator roles are only checked when they change, so admins who can't manage roles can still edit the rest
		if (data.creatorRoles && JSON.stringify(data.creatorRoles) !== JSON.stringify(original.creatorRoles ?? {})) {
			checkCreatorRoles(guild, await guild.members.fetch(req.user.id), data.creatorRoles);
		}

		// questions that already exist must belong to this category; anything else is created
		let questionWrites;
		if (questions) {
			const existingIds = new Set(original.questions.map(q => q.id));
			questionWrites = {
				create: [],
				update: [],
			};
			for (const q of questions) {
				const id = q.id;
				delete q.id;
				if (id && existingIds.has(id)) {
					questionWrites.update.push({
						data: q,
						where: { id },
					});
				} else {
					questionWrites.create.push(q);
				}
			}
		}

		const category = await client.prisma.category.update({
			data: {
				...data,
				questions: questionWrites,
			},
			select,
			where: { id: categoryId },
		});

		// staff stay anonymous in the tickets that are open now, even if the setting is turned off again
		if (category.anonymous && !original.anonymous) {
			await client.prisma.ticket.updateMany({
				data: { anonymousStaff: true },
				where: {
					categoryId,
					open: true,
				},
			});
			// logs and close requests use cached tickets
			const { ticketIds } = await findCached(client, { id: categoryId });
			await forgetCategories(client, {
				categoryIds: [],
				ticketIds,
			});
		}

		// update caches
		await client.tickets.getCategory(categoryId, true);
		const staffRoles = await updateStaffRoles(guild);

		if (req.user.accessToken && JSON.stringify(category.staffRoles) !== JSON.stringify(original.staffRoles)) {
			updateCommandPermissions(guild, req.user.accessToken, staffRoles);
		}

		logAdminEvent(client, {
			action: 'update',
			diff: {
				original,
				updated: category,
			},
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
