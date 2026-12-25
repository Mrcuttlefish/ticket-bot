/** What the bot has cached about a server's data, to forget when it's replaced or deleted. */

const { forgetGuildSettings } = require('./guild-settings');

/**
 * The categories and open tickets that may be cached. Call this before the data is deleted.
 * @param {import('client')} client
 * @param {{ guildId?: string, id?: number }} where the categories: all of a server's, or one
 * @returns {Promise<{ categoryIds: number[], ticketIds: string[] }>}
 */
async function findCached(client, where) {
	const [categories, tickets] = await Promise.all([
		client.prisma.category.findMany({
			select: { id: true },
			where,
		}),
		client.prisma.ticket.findMany({
			select: { id: true },
			where: {
				...(where.id ? { categoryId: where.id } : { guildId: where.guildId }),
				open: true,
			},
		}),
	]);
	return {
		categoryIds: categories.map(category => category.id),
		ticketIds: tickets.map(ticket => ticket.id),
	};
}

/**
 * Forget categories and tickets that were deleted or replaced. Otherwise tickets could still be opened in a deleted
 * category, for up to 12 hours.
 * @param {import('client')} client
 * @param {{ categoryIds: number[], ticketIds: string[] }} cached
 */
async function forgetCategories(client, {
	categoryIds, ticketIds,
}) {
	client.tickets.archiver.forget();
	for (const categoryId of categoryIds) {
		delete client.tickets.$count.categories[categoryId]; // open tickets are counted again
		await client.keyv.delete(`cache/category+guild+questions:${categoryId}`);
	}
	for (const ticketId of ticketIds) await client.keyv.delete(`cache/ticket+category+feedback+guild:${ticketId}`);
}

/**
 * Forget everything about a server after its data was reset or imported. Staff roles are refreshed separately
 * (updateStaffRoles in users.js).
 * @param {import('client')} client
 * @param {string} guildId
 * @param {{ categoryIds: number[], ticketIds: string[] }} cached
 */
async function forgetGuildData(client, guildId, cached) {
	// ticket numbers continue from the tickets there are now (a stale number could clash with an imported ticket)
	delete client.tickets.$numbers[guildId];
	forgetGuildSettings(); // the writes were in a transaction, so the old settings could be read until it ended
	await forgetCategories(client, cached);
	await client.keyv.delete(`cache/guild-tags:${guildId}`);
	await client.keyv.delete(`cache/stats/guild:${guildId}`);
}

module.exports = {
	findCached,
	forgetCategories,
	forgetGuildData,
};
