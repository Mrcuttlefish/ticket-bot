const { pools } = require('../threads');
const { getPortalEvents } = require('./portal');
const { PLACEHOLDER_IDS } = require('./anonymous');

const { crypto } = pools;

// roles, users and channels to remember as archived, across all tickets
const MAX_ARCHIVED = 20_000;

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
		/**
		 * What each ticket's archive has for its roles, users and channels: most messages are from people who have
		 * already written in the ticket, and only the message itself is new.
		 * @type {Map<string, string>}
		 */
		this.$archived = new Map();
	}

	/**
	 * @param {Map<string, string>} written
	 */
	remember(written) {
		for (const [key, value] of written) {
			this.$archived.delete(key); // so it's added again at the end, as the newest
			this.$archived.set(key, value);
		}
		for (const key of this.$archived.keys()) {
			if (this.$archived.size <= MAX_ARCHIVED) break;
			this.$archived.delete(key);
		}
	}

	/** Forget what has been archived, when the rows may have been deleted or replaced. */
	forget() {
		this.$archived.clear();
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
		// what's written with this message, to remember once it has been saved
		const written = new Map();
		let skipped = false;
		/** Whether a role, user or channel has to be written, or the ticket's archive already has it as it is now. */
		const changed = (type, id, values) => {
			const key = `${ticketId}/${type}/${id}`;
			const value = JSON.stringify(values);
			if (this.$archived.get(key) === value) {
				skipped = true;
				return false;
			}
			written.set(key, value);
			return true;
		};

		try {
			const queries = [];

			// the author may not be a member (e.g. webhooks, or users who have left the server)
			if (message.member) members.add(message.member);

			for (const member of members) {
				roles.add(hoistedRole(member));
			}

			const everyone = message.guild.roles.everyone;
			if (!message.member && message.author) roles.add(everyone);

			// archived users reference archived roles, and messages reference users, so the order matters
			for (const role of roles) {
				const data = {
					colour: role.hexColor.slice(1),
					name: role.name,
				};
				if (!changed('role', role.id, data)) continue;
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

			if (!message.member && message.author) {
				// an existing row is kept as it is (it may be from when they were a member)
				if (this.$archived.has(`${ticketId}/user/${message.author.id}`)) {
					skipped = true;
				} else {
					queries.push(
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
					written.set(`${ticketId}/user/${message.author.id}`, '');
				}
			}

			for (const member of members) {
				const data = {
					avatar: member.avatar || member.user.avatar, // TODO: save avatar in user/avatars/
					bot: member.user.bot,
					discriminator: member.user.discriminator,
					displayName: member.displayName || null,
					roleId: hoistedRole(member).id,
					username: member.user.username,
				};
				if (!changed('user', member.user.id, data)) continue;
				data.displayName &&= await crypto.queue(w => w.encrypt(member.displayName));
				data.username = await crypto.queue(w => w.encrypt(member.user.username));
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
				if (!changed('channel', channel.id, data)) continue;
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

			const result = await this.client.prisma.$transaction(queries);
			this.remember(written);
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
			if (error?.code === 'P2003' && skipped && attempt < 3) {
				// the author's row isn't there after all (e.g. the server's data was replaced by an import), so write
				// everything again
				this.forget();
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
