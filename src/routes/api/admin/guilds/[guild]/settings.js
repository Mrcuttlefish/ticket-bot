const { findOrCreateGuild } = require('../../../../../lib/guild-settings');
const { logAdminEvent } = require('../../../../../lib/logging.js');
const {
	DESTINATIONS, changedDestinations,
} = require('../../../../../lib/dashboard-roles');
const {
	canBeDashboardRole, describeDashboardRoles, readDashboardRoles, sameDashboardRoles,
} = require('../../../../../lib/dashboard-permissions');
const {
	ChannelType,
	Colors,
} = require('discord.js');
const {
	ValidationError,
	sanitize,
	schemas,
} = require('../../../../../lib/validation');
const {
	maskWebhookSecret,
	prepareWebhookSecret,
} = require('../../../../../lib/webhook-secret');

/**
 * Settings as they're sent to the dashboard: the webhook secret masked and the dashboard roles in the current format
 */
const present = (settings, guild) => ({
	...maskWebhookSecret(settings),
	dashboardRoles: readDashboardRoles(settings.dashboardRoles, canBeDashboardRole(guild)),
});

/** Settings for the log channel and change history, with readable dashboard roles */
const forLog = (settings, guild) => settings && ({
	...maskWebhookSecret(settings),
	dashboardRoles: describeDashboardRoles(readDashboardRoles(settings.dashboardRoles), guild),
});

module.exports.get = fastify => ({
	handler: async req => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const id = req.params.guild;
		const settings = await findOrCreateGuild(client, id);

		const visible = present(settings, client.guilds.cache.get(id));
		// the category and panel pages show some of these settings, but not where tickets go or who has access
		if (!req.dashboardPermissions.includes('general')) {
			for (const field of [...DESTINATIONS, 'dashboardRoles']) delete visible[field];
		}
		return visible;
	},
	onRequest: [fastify.authenticate, fastify.canManage('general', 'categories', 'panels')],
});

module.exports.patch = fastify => ({
	handler: async (req, res) => {
		// only known fields; prevents nested relation writes and foreign key changes
		const data = sanitize(req.body, schemas.guildSettings);
		const colours = ['errorColour', 'primaryColour', 'successColour'];
		for (const c of colours) {
			if (data[c] && !/^#[0-9a-f]{3,6}$/i.test(data[c]) && !(data[c] in Colors)) { // if not null/empty and not hex
				throw new ValidationError(c, `${data[c]} is not a valid colour. Valid colours are HEX and: ${Object.keys(Colors).join(', ')}`);
			}
		}

		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const id = req.params.guild;
		const guild = client.guilds.cache.get(id);
		const original = await client.prisma.guild.findUnique({ where: { id } });

		// where transcripts, logs and webhook events go is for Manage Server only: dashboard roles could send every
		// ticket to a channel or server they read
		if (req.viaDashboardRole && changedDestinations(data, original).length) {
			return res.code(403).send({
				error: 'Forbidden',
				message: 'You need the Manage Server permission to change where transcripts, logs and webhook events go.',
				statusCode: 403,
			});
		}

		for (const field of ['logChannel', 'transcriptChannel']) {
			if (!data[field]) continue;
			// the log and transcript channels must be text channels in this guild
			const channel = guild.channels.cache.get(data[field]);
			if (!channel || !channel.isTextBased() || channel.type === ChannelType.GuildVoice) {
				throw new ValidationError(field, 'must be a text channel in this server');
			}
		}

		if (Array.isArray(data.autoTag)) {
			data.autoTag = data.autoTag.filter(channelId => guild.channels.cache.has(channelId));
		}
		if (data.webhookSecret) {
			// required here rather than at the top so the route can be loaded without starting worker threads
			const { crypto } = require('../../../../../lib/threads').pools;
			await prepareWebhookSecret(data, text => crypto.queue(w => w.encrypt(text)));
		} else {
			await prepareWebhookSecret(data);
		}

		if (data.dashboardRoles !== undefined) {
			const hasRole = canBeDashboardRole(guild);
			// roles that were deleted from the server don't count as a change
			const before = readDashboardRoles(original?.dashboardRoles, hasRole);
			data.dashboardRoles = readDashboardRoles(data.dashboardRoles, hasRole);
			// only members with Manage Server can choose who else gets into the dashboard
			if (req.viaDashboardRole && !sameDashboardRoles(before, data.dashboardRoles)) {
				return res.code(403).send({
					error: 'Forbidden',
					message: 'You need the Manage Server permission to change the dashboard roles.',
					statusCode: 403,
				});
			}
		}
		const settings = await client.prisma.guild.update({
			data: data,
			include: { categories: { select: { id: true } } },
			where: { id },
		});

		// Update cached categories, which include guild settings
		for (const { id } of settings.categories) await client.tickets.getCategory(id, true);

		// polls people can still vote in should say the same as new ones
		if (settings.anonymousPollNotice !== (original?.anonymousPollNotice ?? null)) {
			client.tickets.track(client.polls.renderAnonymous(id));
		}

		// don't log the categories
		delete settings.categories;

		logAdminEvent(client, {
			action: 'update',
			diff: {
				original: forLog(original, guild),
				updated: forLog(settings, guild),
			},
			guildId: id,
			target: {
				id,
				name: client.guilds.cache.get(id).name,
				type: 'settings',
			},
			userId: req.user.id,
		});
		return present(settings, guild);
	},
	onRequest: [fastify.authenticate, fastify.canManage('general')],
});
