const { ownerId } = require('./tickets/anonymous-member');

/**
 * Whether a channel (or thread) no longer exists. Other errors (e.g. a network problem) don't count.
 * @param {import('client')} client
 * @param {string} id
 */
async function isGone(client, id) {
	try {
		return !(await client.channels.fetch(id));
	} catch (error) {
		return error?.code === 10003; // Unknown Channel
	}
}

/**
 * @param {import("client")} client
 */
module.exports = async client => {
	// load ticket numbers
	const [guilds, numbers] = await Promise.all([
		client.prisma.guild.findMany({ select: { id: true } }),
		client.prisma.ticket.groupBy({
			_max: { number: true },
			by: ['guildId'],
		}),
	]);
	const highest = new Map(numbers.map(({
		_max, guildId,
	}) => [guildId, _max.number]));
	for (const guild of guilds) client.tickets.$numbers[guild.id] = highest.get(guild.id) ?? 0;

	// load total number of open tickets
	const categories = await client.prisma.category.findMany({
		select: {
			cooldown: true,
			id: true,
			tickets: {
				select: {
					anonymousCreatorId: true,
					createdById: true,
					guildId: true,
					id: true,
				},
				where: { open: true },
			},
		},
	});
	let deleted = 0;
	let ticketCount = 0;
	let cooldowns = 0;
	for (const category of categories) {
		ticketCount += category.tickets.length;
		client.tickets.$count.categories[category.id] = { total: category.tickets.length };
		for (const ticket of category.tickets) {
			if (client.tickets.$count.categories[category.id][ownerId(ticket)]) {
				client.tickets.$count.categories[category.id][ownerId(ticket)]++;
			} else {
				client.tickets.$count.categories[category.id][ownerId(ticket)] = 1;
			}
			/** @type {import("discord.js").Guild} */
			const guild = client.guilds.cache.get(ticket.guildId);
			// archived threads (thread tickets) aren't cached, so only close tickets whose channel Discord says is gone
			if (guild && guild.available && !client.channels.cache.has(ticket.id) && await isGone(client, ticket.id)) {
				try {
					await client.tickets.finallyClose(ticket.id, { reason: 'channel deleted' });
					deleted++;
				} catch (error) {
					client.log.warn('Failed to close ticket', ticket.id);
					client.log.error(error);
				}
			}

		}
		if (category.cooldown) {
			const recent = await client.prisma.ticket.findMany({
				orderBy: { createdAt: 'asc' },
				select: {
					createdAt: true,
					anonymousCreatorId: true,
					createdById: true,
				},
				where: {
					categoryId: category.id,
					createdAt: { gt: new Date(Date.now() - category.cooldown) },
				},
			});
			cooldowns += recent.length;
			for (const ticket of recent) {
				const cacheKey = `cooldowns/category-member:${category.id}-${ownerId(ticket)}`;
				const expiresAt = ticket.createdAt.getTime() + category.cooldown;
				const TTL = expiresAt - Date.now();
				await client.keyv.set(cacheKey, expiresAt, TTL);
			}
		}
	}
	// const ticketCount = categories.reduce((total, category) => total + category.tickets.length, 0);
	client.log.info(`Cached ticket count of ${categories.length} categories (${ticketCount} open tickets)`);
	client.log.info(`Loaded ${cooldowns} active cooldowns`);
	client.log.info(`Closed ${deleted} deleted tickets`);
	return true;
};
