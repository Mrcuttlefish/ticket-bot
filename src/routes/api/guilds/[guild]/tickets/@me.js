const { ownedBy } = require('../../../../../lib/tickets/anonymous-member');
const {
	addMessageCounts, serializeTicket,
} = require('../../../../../lib/tickets/portal');

// the viewer's own tickets, in the portal's ticket shape (raw rows would show who claimed or closed anonymous tickets)
module.exports.get = fastify => ({
	handler: async req => {
		const { client } = req.routeOptions.config;
		/** @type {import("@prisma/client").PrismaClient} */
		const prisma = client.prisma;
		const guild = client.guilds.cache.get(req.params.guild);
		const tickets = await prisma.ticket.findMany({
			include: { category: true },
			orderBy: { createdAt: 'desc' },
			where: {
				...ownedBy(req.user.id),
				guildId: guild.id,
			},
		});
		await addMessageCounts(client, tickets);
		return Promise.all(tickets.map(ticket => serializeTicket(ticket)));
	},
	onRequest: [fastify.authenticate, fastify.isMember],
});
