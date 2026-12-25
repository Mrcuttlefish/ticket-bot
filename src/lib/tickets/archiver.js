const { pools } = require('../threads');
const { getPortalEvents } = require('./portal');
const { PLACEHOLDER_IDS } = require('./anonymous');

const { crypto } = pools;

/**
 * Returns highest (roles.highest) hoisted role, or everyone
 * @param {import("discord.js").GuildMember} member
 * @returns {import("discord.js").Role}
 */
const hoistedRole = member => member.roles.hoist || member.guild.roles.everyone;

module.exports = class TicketArchiver {
	constructor(client) {
		/** @type {import("client")} */
		this.client = client;
	}

	/** Add or update a message
	 * @param {string} ticketId
	 * @param {import("discord.js").Message} message
	 * @param {boolean?} external
	 * @param {number} [attempt]
	 * @returns {import("@prisma/client").ArchivedMessage|boolean}
	 */
	async saveMessage(ticketId, message, external = false, attempt = 1) {
		if (process.env.OVERRIDE_ARCHIVE === 'false') return false;

		// placeholder authors (anonymous.js) aren't Discord users
		if (!message.member && !PLACEHOLDER_IDS.has(message.author?.id)) {
			try {
				message.member = await message.guild.members.fetch(message.author.id);
			} catch {
				this.client.log.verbose('Failed to fetch member %s of %s', message.author.id, message.guild.id);
			}
		}

		const channels = new Set(message.mentions.channels.values());
		const members = new Set(message.mentions.members.values());
		const roles = new Set(message.mentions.roles.values());

		try {
			const queries = [];

			// the author may not be a member (e.g. webhooks, or users who have left the server)
			if (message.member) members.add(message.member);

			for (const member of members) {
				roles.add(hoistedRole(member));
			}

			// archived users reference archived roles, so this has to run after the role queries below
			const authorQueries = [];
			if (!message.member && message.author) {
				const everyone = message.guild.roles.everyone;
				roles.add(everyone);
				authorQueries.push(
					this.client.prisma.archivedUser.upsert({
						create: {
							avatar: message.author.avatar,
							bot: message.author.bot,
							discriminator: message.author.discriminator,
							displayName: await crypto.queue(w => w.encrypt(message.author.displayName ?? message.author.username)),
							roleId: everyone.id,
							ticketId,
							userId: message.author.id,
							username: await crypto.queue(w => w.encrypt(message.author.username)),
						},
						select: { ticketId: true },
						update: {},
						where: {
							ticketId_userId: {
								ticketId,
								userId: message.author.id,
							},
						},
					}),
				);
			}

			for (const role of roles) {
				const data = {
					colour: role.hexColor.slice(1),
					name: role.name,
				};
				queries.push(
					this.client.prisma.archivedRole.upsert({
						create: {
							...data,
							roleId: role.id,
							ticketId,
						},
						select: { ticketId: true },
						update: data,
						where: {
							ticketId_roleId: {
								roleId: role.id,
								ticketId,
							},
						},
					}),
				);
			}

			for (const member of members) {
				const data = {
					avatar: member.avatar || member.user.avatar, // TODO: save avatar in user/avatars/
					bot: member.user.bot,
					discriminator: member.user.discriminator,
					displayName: member.displayName ? await crypto.queue(w => w.encrypt(member.displayName)) : null,
					roleId: !!member && hoistedRole(member).id,
					username: await crypto.queue(w => w.encrypt(member.user.username)),
				};
				queries.push(
					this.client.prisma.archivedUser.upsert({
						create: {
							...data,
							ticketId,
							userId: member.user.id,
						},
						select: { ticketId: true },
						update: data,
						where: {
							ticketId_userId: {
								ticketId,
								userId: member.user.id,
							},
						},
					}),
				);
			}

			for (const channel of channels) {
				const data = {
					channelId: channel.id,
					name: channel.name,
					ticketId,
				};
				queries.push(
					this.client.prisma.archivedChannel.upsert({
						create: data,
						select: { ticketId: true },
						update: data,
						where: {
							ticketId_channelId: {
								channelId: channel.id,
								ticketId,
							},
						},
					}),
				);
			}

			const data = {
				content: await crypto.queue(w => w.encrypt(
					JSON.stringify({
						attachments: [...message.attachments.values()],
						components: [...message.components.values()],
						content: message.content,
						editedAt: message.editedAt ?? null,
						embeds: message.embeds.map(embed => ({ ...embed })),
						reference: message.reference?.messageId ?? null,
						...(message.viaWeb && { viaWeb: true }), // sent from the portal
					}),
				)),
				createdAt: message.createdAt,
				edited: !!message.editedAt,
				external,
			};

			queries.push(
				this.client.prisma.archivedMessage.upsert({
					create: {
						...data,
						authorId: message.author?.id || 'default',
						id: message.id,
						realAuthorId: message.realAuthorId ?? null, // anonymous messages; never shown
						ticketId,
					},
					select: { ticketId: true },
					update: data,
					where: { id: message.id },
				}),
			);

			queries.splice(roles.size, 0, ...authorQueries); // after the roles, before the message
			const result = await this.client.prisma.$transaction(queries);
			getPortalEvents(this.client).emit('message', {
				messageId: message.id,
				ticketId,
			});
			return result;
		} catch (error) {
			if (error?.code === 'P2002' && attempt < 3) {
				// messages sent close together archive the same roles and users at the same time; upserts aren't
				// atomic (find, then create), so one can fail on the primary key. Trying again updates the row instead.
				return await this.saveMessage(ticketId, message, external, attempt + 1);
			}
			if (error?.code === 'P2003') {
				// foreign key failure: the ticket no longer exists (e.g. the guild's data was reset or imported
				// while the channel was still open), so there is nothing to archive the message into (upstream #453)
				this.client.log.verbose('Not archiving message %s because ticket %s no longer exists', message.id, ticketId);
				return false;
			}
			this.client.log.error('Failed to archive message %s', message.id);
			this.client.log.error(error);
			return false;
		}
	}
};
