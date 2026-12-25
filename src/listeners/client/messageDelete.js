const { Listener } = require('@eartharoid/dbf');
const { resolveCategorySettings } = require('../../lib/tickets/options');
const {
	AuditLogEvent, MessageFlags,
} = require('discord.js');
const { logMessageEvent } = require('../../lib/logging');
const { pools } = require('../../lib/threads');
const { getPortalEvents } = require('../../lib/tickets/portal');

const { crypto } = pools;

module.exports = class extends Listener {
	constructor(client, options) {
		super(client, {
			...options,
			emitter: client,
			event: 'messageDelete',
		});
	}

	/**
	 * @param {import("discord.js").Message} message
	 */
	async run(message) {
		/** @type {import("client")} */
		const client = this.client;

		if (!message.guild) return;
		// anonymous staff messages are deleted after being posted again by the bot; the archived original stays
		if (client.tickets.$relayed.delete(message.id)) return;

		const ticket = await client.prisma.ticket.findUnique({
			include: {
				category: true,
				guild: true,
			},
			where: { id: message.channel.id },
		});
		if (!ticket || ticket.guildId !== message.guild.id) return;

		let content = message.cleanContent;

		// the bot's own messages aren't logged, so who deleted them doesn't matter
		const logged = message.author?.id !== client.user.id && !message.flags.has(MessageFlags.Ephemeral);
		const logEvent = logged && (await message.guild.fetchAuditLogs({
			limit: 1,
			type: AuditLogEvent.MessageDelete,
		})).entries.first();

		if (resolveCategorySettings(ticket.guild, ticket.category).archive) {
			try {
				const archived = await client.prisma.archivedMessage.update({
					data: { deleted: true },
					where: { id: message.id },
				});
				getPortalEvents(client).emit('message-deleted', {
					messageId: message.id,
					ticketId: ticket.id,
				});
				if (archived?.content) {
					if (!content) {
						const string = await crypto.queue(w => w.decrypt(archived.content));
						content = JSON.parse(string).content; // won't be cleaned
					}
				}
			} catch (error) {
				if ((error.meta?.cause || error.cause) === 'Record to update not found.') {
					client.log.warn(`Archived message ${message.id} can't be marked as deleted because it doesn't exist`);
				} else {
					client.log.warn('Failed to "delete" archived message', message.id);
					client.log.error(error);
				}
			}
		}

		let {
			executor,
			target,
		} = logEvent || {};

		executor ||= undefined;
		if (target?.id !== message.author?.id) executor = undefined;

		if (executor) {
			try {
				executor = await message.guild.members.fetch(executor.id);
			} catch (error) {
				client.log.error(error);
			}
		}

		if (logged) {
			await logMessageEvent(this.client, {
				action: 'delete',
				diff: {
					original: { content },
					updated: { content: '' },
				},
				executor,
				target: message,
				ticket,
			});
		}
	}
};
