const { Listener } = require('@eartharoid/dbf');
const { ActivityType } = require('discord.js');
const ms = require('ms');
const sync = require('../../lib/sync');
const checkForUpdates = require('../../lib/updates');
const {
	getAverageTimes,
	getAverageRating,
	sendToHouston,
} = require('../../lib/stats');
const handleStaleTickets = require('../../lib/stale');
const { runAutomations } = require('../../lib/automations');
const { deleteExpiredChannels } = require('../../lib/tickets/closed');
const { syncIcons } = require('../../lib/icons');
const { warnAboutSupers } = require('../../lib/supers');

module.exports = class extends Listener {
	constructor(client, options) {
		super(client, {
			...options,
			emitter: client,
			// discord.js renamed 'ready' to 'clientReady' ('ready' logs a deprecation warning, and v15 drops it)
			event: 'clientReady',
			once: true,
		});
	}

	async run() {
		/** @type {import("client")} */
		const client = this.client;

		// process.title = `"[Discord Tickets] ${client.user.tag}"`; // too long and gets cut off
		process.title = 'tickets';
		client.log.success('Connected to Discord as "%s" over %d shards', client.user.tag, client.ws.shards.size);

		await client.initAfterLogin();

		// superusers rank above every server's owner, so name them (the old default was upstream's developer)
		warnAboutSupers(client).catch(error => client.log.error(error));

		// fill cache
		await sync(client);

		if (process.env.PUBLISH_COMMANDS === 'true') {
			client.log.info('Automatically publishing commands...');
			client.commands.publish()
				.then(commands => client.log.success('Published %d commands', commands?.size))
				.catch(client.log.error);
		}

		await client.application.fetch();
		if (process.env.PUBLIC_BOT === 'true' && !client.application.botPublic) {
			client.log.warn('The `PUBLIC_BOT` environment variable is set to `true`, but the bot is not public.');
		} else if (process.env.PUBLIC_BOT !== 'true' && client.application.botPublic) {
			client.log.warn('Your bot is public, but public features are disabled. Set the `PUBLIC_BOT` environment variable to `true`, or make your bot private.');
		}

		// commands are not cached automatically
		await client.application.commands.fetch();

		// custom icons (upstream #590); buttons use the locale's emojis until (or unless) this succeeds
		if (client.config.icons) {
			syncIcons(client)
				.then(icons => client.log.success('Using %d custom icons', icons.size))
				.catch(error => {
					client.log.warn('Failed to upload the custom icons, so buttons will use the default emojis');
					client.log.error(error);
				});
		}

		// presence/activity
		if (client.config.presence.activities?.length > 0) {
			let next = 0;
			const setPresence = async () => {
				client.log.verbose.cron('Updating presence');
				const cacheKey = 'cache/presence';
				let cached = await client.keyv.get(cacheKey);
				if (!cached) {
					const tickets = await client.prisma.ticket.findMany({
						select: {
							closedAt: true,
							createdAt: true,
							feedback: { select: { rating: true } },
							firstResponseAt: true,
						},
					});
					const closedTickets = tickets.filter(t => t.closedAt);
					const closedTicketsWithResponse = closedTickets.filter(t => t.firstResponseAt);
					const {
						avgResolutionTime,
						avgResponseTime,
					} = await getAverageTimes(closedTicketsWithResponse);
					const avgRating = await getAverageRating(closedTickets);

					cached = {
						avgRating: avgRating.toFixed(1),
						avgResolutionTime: ms(avgResolutionTime),
						avgResponseTime: ms(avgResponseTime),
						guilds: client.guilds.cache.size,
						openTickets: tickets.length - closedTickets.length,
						totalTickets: tickets.length,
					};
					await client.keyv.set(cacheKey, cached, ms('15m'));
				}
				const activity = { ...client.config.presence.activities[next] };
				activity.name = activity.name
					.replace(/{+avgResolutionTime}+/gi, cached.avgResolutionTime)
					.replace(/{+avgResponseTime}+/gi, cached.avgResponseTime)
					.replace(/{+avgRating}+/gi, cached.avgRating)
					.replace(/{+guilds}+/gi, cached.guilds)
					.replace(/{+openTickets}+/gi, cached.openTickets)
					.replace(/{+totalTickets}+/gi, cached.totalTickets);
				if (activity.type === ActivityType.Custom) {
					// custom status (upstream #532): the text goes in `state`
					activity.state = activity.name;
					activity.name = 'Custom Status';
				}
				client.user.setPresence({
					activities: [activity],
					status: client.config.presence.status,
				});
				next++;
				if (next === client.config.presence.activities.length) next = 0;
			};
			setPresence();
			if (client.config.presence.activities.length > 1) setInterval(() => setPresence(), client.config.presence.interval * 1000);
		} else {
			client.log.info('Presence activities are disabled');
		}

		// stats posting
		if (client.config.stats) {
			sendToHouston(client);
			setInterval(() => sendToHouston(client), ms('12h'));
		}

		if (client.config.updates) {
			checkForUpdates(client);
			setInterval(() => checkForUpdates(client), ms('1w'));
		}

		// delete the kept channels of closed tickets when their time is up (categories' keepClosedFor)
		const sweep = () => deleteExpiredChannels(client).catch(error => client.log.error(error));
		sweep();
		setInterval(sweep, ms('1m'));

		// close polls when their time is up
		const closePolls = () => client.polls.closeExpired().catch(error => client.log.error(error));
		closePolls();
		setInterval(closePolls, ms('1m'));

		if (process.env.PUBLIC_BOT === 'true') {
			client.log.notice('Inactivity warnings and auto-close features are disabled');
			client.log.warn('Unset PUBLIC_BOT to re-enable stale ticket handling');
		} else {
			// send inactivity warnings and close stale tickets
			const staleInterval = ms('15m');
			setInterval(() => handleStaleTickets(client, staleInterval), staleInterval);
			// per-category automations (lib/automations.js)
			setInterval(() => runAutomations(client).catch(error => client.log.error(error)), staleInterval);
		}
	}
};
