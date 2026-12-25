/* eslint-disable no-underscore-dangle */

const { version } = require('../../package.json');
const { md5 } = require('./misc');
const {
	getGroupedAverages, toAverages,
} = require('./averages');

const msToMins = ms => Number((ms / 1000 / 60).toFixed(2));

/**
 * What's reported for each server.
 * @param {import("../client")} client
 * @param {number} messages
 * @returns {Promise<{ reports: object[], total: number }>} `total` includes the servers that aren't cached
 */
async function getGuildReports(client, messages) {
	const [guilds, tickets, averages] = await Promise.all([
		client.prisma.guild.findMany({
			select: {
				autoClose: true,
				categories: {
					select: {
						_count: { select: { questions: true } },
						claiming: true,
						enableFeedback: true,
						requireTopic: true,
					},
				},
				id: true,
				locale: true,
				logChannel: true,
				tags: { select: { regex: true } },
			},
		}),
		client.prisma.ticket.groupBy({
			_count: { _all: true },
			by: ['guildId'],
		}),
		getGroupedAverages(client.prisma, 'guildId'),
	]);
	const counts = new Map(tickets.map(row => [row.guildId, row._count._all]));
	const reports = guilds
		.filter(guild => client.guilds.cache.has(guild.id))
		.map(guild => {
			const {
				avgResolutionTime, avgResponseTime,
			} = averages.get(guild.id) ?? toAverages();
			return {
				avg_resolution_time: msToMins(avgResolutionTime),
				avg_response_time: msToMins(avgResponseTime),
				categories: guild.categories.length,
				features: {
					auto_close: msToMins(guild.autoClose),
					claiming: guild.categories.filter(c => c.claiming).length,
					feedback: guild.categories.filter(c => c.enableFeedback).length,
					logs: !!guild.logChannel,
					questions: guild.categories.filter(c => c._count.questions).length,
					tags: guild.tags.length,
					tags_regex: guild.tags.filter(t => t.regex).length,
					topic: guild.categories.filter(c => c.requireTopic).length,
				},
				id: md5(guild.id),
				locale: guild.locale,
				members: client.guilds.cache.get(guild.id).memberCount,
				messages, // * global not guild, don't count archivedMessage table rows, they can be deleted
				tickets: counts.get(guild.id) ?? 0,
			};
		});
	return {
		reports,
		total: guilds.length,
	};
}

/**
 * Report stats to Houston
 * @param {import("../client")} client
 */
async function sendToHouston(client) {
	client.log.info.cron('Preparing Houston report');
	const users = await client.prisma.user.aggregate({
		_count: true,
		_sum: { messageCount: true },
	});
	const {
		reports, total,
	} = await getGuildReports(client, users._sum.messageCount);
	const stats = {
		activated_users: users._count,
		arch: process.arch,
		database: process.env.DB_PROVIDER,
		guilds: reports,
		id: md5(client.user.id),
		node: process.version,
		os: process.platform,
		version,
	};
	const delta = total - stats.guilds.length;

	if (delta !== 0) {
		client.log.warn('%d guilds are not cached and were excluded from the stats report', delta);
	}

	try {
		client.log.verbose('Reporting to Houston:', stats);
		const res = await fetch('https://stats.discordtickets.app/api/v4/houston', {
			body: JSON.stringify(stats),
			headers: { 'content-type': 'application/json' },
			method: 'POST',
		});
		if (!res.ok) throw res;
		client.log.success('Posted client stats');
		client.log.debug(res);
	} catch (res) {
		client.log.warn('The following error is not important and can be safely ignored');
		try {
			const json = await res.json();
			client.log.error('An error occurred whilst posting stats:', json);
		} catch (error) {
			client.log.error('An error occurred whilst posting stats and the response couldn\'t be parsed:', error.message);
		}
		client.log.debug(res);
	}
};

module.exports = {
	getGuildReports,
	sendToHouston,
};
