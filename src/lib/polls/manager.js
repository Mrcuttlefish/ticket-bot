/**
 * Polls, made with /poll or in the dashboard.
 *
 * In an anonymous poll, nobody in the server can see who voted for what, or who made the poll: not in Discord, the
 * dashboard, its API or the log channel, staff and admins included. Like anonymous tickets (see tickets/anonymous.js),
 * who they are is always kept where it can be found for safety or legal reasons: in the database (`polls` and
 * `poll_votes`), in the bot's own log (console and log files, which also show votes that were changed), and in the
 * server export that only the server's owner can download. Deleting a poll only hides it, so this is kept.
 */

const {
	PermissionFlagsBits,
	RESTJSONErrorCodes,
} = require('discord.js');
const { guildChannel } = require('../logging');
const { ValidationError } = require('../validation');
const { sanitizePoll } = require('./options');
const {
	buildPollMessage, showResults,
} = require('./message');
const { logPollEvent } = require('./log');

const REFRESH_DELAY = 2000;
const GONE = [RESTJSONErrorCodes.UnknownChannel, RESTJSONErrorCodes.UnknownMessage];

module.exports = class PollManager {
	constructor(client) {
		/** @type {import("client")} */
		this.client = client;
		// votes come in bursts, so a poll's message is edited at most this often (ms)
		this.refreshDelay = REFRESH_DELAY;
		/** @type {Set<string>} polls waiting to be refreshed */
		this.$refreshing = new Set();
		/** @type {Map<string, Promise>} the last change to each poll, see lock() */
		this.$locks = new Map();
	}

	/**
	 * Run changes to a poll one at a time, so quick clicks can't get past the limit on choices and a vote can't be
	 * counted after the poll closed.
	 * @template T
	 * @param {string} pollId
	 * @param {() => Promise<T>} fn
	 * @returns {Promise<T>}
	 */
	async lock(pollId, fn) {
		const previous = this.$locks.get(pollId) ?? Promise.resolve();
		const run = previous.then(fn);
		const done = run.catch(() => {});
		this.$locks.set(pollId, done);
		try {
			return await run;
		} finally {
			if (this.$locks.get(pollId) === done) this.$locks.delete(pollId);
		}
	}

	/**
	 * A poll in this server that hasn't been deleted.
	 * @param {string} guildId
	 * @param {string} pollId
	 */
	async get(guildId, pollId) {
		if (typeof pollId !== 'string' || !pollId) return null;
		return await this.client.prisma.poll.findFirst({
			where: {
				deletedAt: null,
				guildId,
				id: pollId,
			},
		});
	}

	/**
	 * Count polls' votes.
	 * @param {object[]} polls
	 * @returns {Promise<Map<string, { counts: number[], voters: number }>>}
	 */
	async tally(polls) {
		const tallies = new Map(polls.map(poll => [poll.id, {
			counts: poll.options.map(() => 0),
			voters: 0,
		}]));
		if (tallies.size === 0) return tallies;
		const where = { pollId: { in: [...tallies.keys()] } };
		const [options, voters] = await Promise.all([
			this.client.prisma.pollVote.groupBy({
				_count: { userId: true },
				by: ['pollId', 'option'],
				where,
			}),
			this.client.prisma.pollVote.groupBy({
				by: ['pollId', 'userId'],
				where,
			}),
		]);
		for (const row of options) {
			const { counts } = tallies.get(row.pollId);
			// eslint-disable-next-line no-underscore-dangle
			if (row.option < counts.length) counts[row.option] = row._count.userId;
		}
		for (const { pollId } of voters) tallies.get(pollId).voters++;
		return tallies;
	}

	/**
	 * Post a new poll. Throws a ValidationError if the member's input or the channel can't be used.
	 * @param {object} options
	 * @param {import('discord.js').GuildMember} options.member who's making the poll
	 * @param {object} options.input see options.js
	 */
	async create({
		input, member,
	}) {
		const { client } = this;
		const { guild } = member;
		const {
			channel: channelId, duration, ...data
		} = sanitizePoll(input);
		const channel = guild.channels.cache.get(channelId);
		if (!channel?.isTextBased?.()) throw new ValidationError('channel', 'choose a text channel in this server');
		const send = channel.isThread?.() ? PermissionFlagsBits.SendMessagesInThreads : PermissionFlagsBits.SendMessages;
		const needs = [PermissionFlagsBits.ViewChannel, send];
		if (!client.supers.includes(member.id) && !channel.permissionsFor(member)?.has(needs)) {
			throw new ValidationError('channel', 'you can\'t send messages in this channel');
		}
		if (!channel.permissionsFor(guild.members.me)?.has([...needs, PermissionFlagsBits.EmbedLinks])) {
			throw new ValidationError('channel', 'the bot needs the View Channel, Send Messages and Embed Links permissions in this channel');
		}

		// stored first, so there's never a poll in Discord that isn't in the database
		let poll = await client.prisma.poll.create({
			data: {
				...data,
				channelId,
				closesAt: duration ? new Date(Date.now() + duration) : null,
				createdById: member.id,
				guild: { connect: { id: guild.id } },
			},
		});
		try {
			const message = await channel.send(await this.build(poll));
			poll = await client.prisma.poll.update({
				data: { messageId: message.id },
				where: { id: poll.id },
			});
		} catch (error) {
			await client.prisma.poll.delete({ where: { id: poll.id } }); // nobody could have voted
			throw error;
		}
		client.log.info.polls(`${member.user.tag} (${member.id}) created ${poll.anonymous ? 'anonymous' : 'named'} poll ${poll.id}`);
		client.tickets.track(logPollEvent(client, {
			action: 'create',
			poll,
			userId: member.id,
		}));
		return poll;
	}

	/** The message for a poll as it is now. */
	async build(poll) {
		const { client } = this;
		const settings = await client.prisma.guild.findUnique({
			select: {
				anonymousPollNotice: true,
				footer: true,
				locale: true,
				primaryColour: true,
			},
			where: { id: poll.guildId },
		});
		return buildPollMessage({
			getMessage: client.i18n.getLocale(settings.locale),
			iconURL: client.guilds.cache.get(poll.guildId)?.iconURL(),
			poll,
			settings,
			tally: (await this.tally([poll])).get(poll.id),
		});
	}

	/**
	 * Add, move or take back a vote. Pressing an option again takes the vote back. If only one option can be chosen,
	 * pressing another one moves the vote.
	 * @param {object} options
	 * @param {string} options.guildId
	 * @param {string} options.pollId
	 * @param {number} options.option
	 * @param {import('discord.js').User} options.user
	 * @returns {Promise<{ status: 'closed' | 'full' | 'ok', poll?: object, choices?: number[] }>}
	 */
	async vote({
		guildId, option, pollId, user,
	}) {
		const result = await this.lock(pollId, async () => {
			const { prisma } = this.client;
			const poll = await this.get(guildId, pollId);
			if (!poll || poll.closedAt || (poll.closesAt && poll.closesAt <= new Date())) {
				return {
					poll,
					status: 'closed',
				};
			}
			if (!Number.isInteger(option) || option < 0 || option >= poll.options.length) throw new Error(`Invalid poll option: ${option}`);
			const own = {
				pollId,
				userId: user.id,
			};
			const before = (await prisma.pollVote.findMany({ where: own })).map(vote => vote.option);
			let choices;
			if (before.includes(option)) choices = before.filter(o => o !== option);
			else if (poll.maxChoices === 1) choices = [option];
			else choices = [...before, option];
			choices.sort((a, b) => a - b);
			if (choices.length > poll.maxChoices) {
				return {
					choices: before.sort((a, b) => a - b),
					poll,
					status: 'full',
				};
			}
			// options are kept rather than rewritten, so each vote's `createdAt` stays right
			await prisma.$transaction([
				prisma.pollVote.deleteMany({
					where: {
						...own,
						option: { notIn: choices },
					},
				}),
				...choices.filter(o => !before.includes(o)).map(o => prisma.pollVote.create({
					data: {
						...own,
						option: o,
					},
				})),
			]);
			const list = numbers => numbers.map(o => o + 1).join(', ') || 'nothing';
			this.client.log.info.polls(`${user.tag} (${user.id}) changed their vote in poll ${pollId} from ${list(before)} to ${list(choices)}`);
			return {
				choices,
				poll,
				status: 'ok',
			};
		});
		// also if it's closed, in case its message couldn't be updated when it closed
		if (result.poll && result.status !== 'full') this.refresh(pollId);
		return result;
	}

	/**
	 * Close a poll and show its final results.
	 * @param {object} poll
	 * @param {string | null} userId null if it ended by itself
	 * @returns {Promise<object | null>} the closed poll, or null if it was already closed
	 */
	async close(poll, userId = null) {
		const { client } = this;
		const closed = await this.lock(poll.id, async () => {
			const { count } = await client.prisma.poll.updateMany({
				data: {
					closedAt: new Date(),
					closedById: userId,
				},
				where: {
					closedAt: null,
					deletedAt: null,
					id: poll.id,
				},
			});
			return count ? await client.prisma.poll.findUnique({ where: { id: poll.id } }) : null;
		});
		if (!closed) return null;
		client.log.info.polls(userId ? `${userId} closed poll ${poll.id}` : `Poll ${poll.id} ended`);
		await this.render(poll.id);
		if (userId) {
			client.tickets.track(logPollEvent(client, {
				action: 'close',
				poll: closed,
				userId,
			}));
		}
		return closed;
	}

	/**
	 * Delete a poll's message and hide the poll. Its votes are kept (see above).
	 * @param {object} poll
	 * @param {string} userId
	 */
	async delete(poll, userId) {
		const { client } = this;
		const count = await this.lock(poll.id, async () => {
			const now = new Date();
			const result = await client.prisma.poll.updateMany({
				data: {
					closedAt: poll.closedAt ?? now,
					deletedAt: now,
					deletedById: userId,
				},
				where: {
					deletedAt: null,
					id: poll.id,
				},
			});
			return result.count;
		});
		if (!count) return;
		client.log.info.polls(`${userId} deleted poll ${poll.id}`);
		try {
			await (await this.fetchMessage(poll))?.delete();
		} catch (error) {
			if (!GONE.includes(error.code)) client.log.warn.polls(`Couldn't delete the message of poll ${poll.id}: ${error.message}`);
		}
		client.tickets.track(logPollEvent(client, {
			action: 'delete',
			poll,
			userId,
		}));
	}

	/** A poll's message, or null if its channel isn't in the poll's server. */
	async fetchMessage(poll) {
		if (!poll.messageId) return null;
		// archived threads aren't cached
		const channel = guildChannel(this.client, poll.guildId, poll.channelId) ?? await this.client.channels.fetch(poll.channelId);
		if (channel?.guildId !== poll.guildId) return null;
		const message = await channel.messages.fetch(poll.messageId);
		return message.author.id === this.client.user.id ? message : null;
	}

	/** Update a poll's message soon, once for all the votes until then. */
	refresh(pollId) {
		if (this.$refreshing.has(pollId)) return;
		this.$refreshing.add(pollId);
		this.client.tickets.track(new Promise(resolve => {
			setTimeout(resolve, this.refreshDelay);
		}).then(() => {
			this.$refreshing.delete(pollId);
			return this.render(pollId);
		}));
	}

	/** Update a poll's message now. Failures are logged, never thrown. */
	async render(pollId) {
		const { client } = this;
		try {
			const poll = await client.prisma.poll.findUnique({ where: { id: pollId } });
			if (!poll || poll.deletedAt) return;
			const message = await this.fetchMessage(poll);
			await message?.edit(await this.build(poll));
		} catch (error) {
			if (GONE.includes(error.code)) {
				// nobody can vote any more
				const { count } = await client.prisma.poll.updateMany({
					data: { closedAt: new Date() },
					where: {
						closedAt: null,
						id: pollId,
					},
				});
				if (count) client.log.info.polls(`Closed poll ${pollId} because its message was deleted`);
			} else {
				client.log.warn.polls(`Couldn't update the message of poll ${pollId}`);
				client.log.error(error);
			}
		}
	}

	/** Update the open anonymous polls of a server, after it changed the notice on them. */
	async renderAnonymous(guildId) {
		const polls = await this.client.prisma.poll.findMany({
			select: { id: true },
			where: {
				anonymous: true,
				closedAt: null,
				deletedAt: null,
				guildId,
			},
		});
		for (const { id } of polls) await this.render(id);
	}

	/** Close the polls whose time is up. */
	async closeExpired() {
		const polls = await this.client.prisma.poll.findMany({
			where: {
				closedAt: null,
				closesAt: { lte: new Date() },
				deletedAt: null,
			},
		});
		for (const poll of polls) {
			try {
				await this.close(poll);
			} catch (error) {
				this.client.log.error(error);
			}
		}
	}

	/**
	 * Who voted for each option, for named polls whose results can be seen.
	 * @param {object} poll
	 * @returns {Promise<string[][] | null>} user IDs by option, or null if they can't be shown
	 */
	async voters(poll) {
		if (poll.anonymous || !showResults(poll)) return null;
		const votes = await this.client.prisma.pollVote.findMany({
			orderBy: { createdAt: 'asc' },
			where: { pollId: poll.id },
		});
		return poll.options.map((_, i) => votes.filter(vote => vote.option === i).map(vote => vote.userId));
	}
};
