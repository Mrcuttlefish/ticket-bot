const { randomUUID } = require('node:crypto');
const unzipper = require('unzipper');
const { createInterface } = require('node:readline');
const { ChannelType } = require('discord.js');
const pkg = require('../../../../../../package.json');
const { pools } = require('../../../../../lib/threads');
const { forgetGuildSettings } = require('../../../../../lib/guild-settings');
const {
	parsePoll, takePolls, writePolls,
} = require('../../../../../lib/polls/transfer');
const {
	escapeHTML, checkTagPattern,
} = require('../../../../../lib/security');
const {
	sanitize,
	sanitizeCategory,
	schemas,
} = require('../../../../../lib/validation');
const {
	canBeDashboardRole, readDashboardRoles,
} = require('../../../../../lib/dashboard-permissions');
const { checkCategoryRefs } = require('../../../../../lib/category-refs');
const {
	updateCommandPermissions, updateStaffRoles,
} = require('../../../../../lib/users');

const MAX_SETTINGS_SIZE = 10 * 1024 * 1024; // 10 MiB
// every ticket is a few queries in the transaction, so big imports get more time
const TRANSACTION_TIMEOUT = 10 * 60_000;
const TRANSACTION_TIME_PER_TICKET = 100;
// open tickets whose channels aren't cached are fetched this many at a time
const FETCH_CONCURRENCY = 10;
const CATEGORY_ALLOW = ['ViewChannel', 'ReadMessageHistory', 'SendMessages', 'EmbedLinks', 'AttachFiles'];

const { import: pool } = pools;

function parseJSON(string) {
	try {
		return JSON.parse(string);
	} catch {
		return null;
	}
}

/**
 * Whether a channel is in this server (and, optionally, of one of these types).
 * @param {import('discord.js').Guild} guild
 * @param {string | null | undefined} channelId
 * @param {number[]} [types]
 */
function inGuild(guild, channelId, types) {
	if (!channelId) return false;
	const channel = guild.channels.cache.get(channelId);
	return Boolean(channel) && channel.guildId === guild.id && (!types || types.includes(channel.type));
}

/**
 * Whether a ticket's channel is in this server. Archived threads (thread tickets nobody wrote in for a week) aren't
 * cached, so a channel that isn't cached anywhere is fetched.
 * @param {import('client')} client
 * @param {import('discord.js').Guild} guild
 * @param {string} channelId
 * @returns {Promise<boolean>}
 */
async function isOwnChannel(client, guild, channelId) {
	if (inGuild(guild, channelId)) return true;
	if (client.channels.cache.has(channelId)) return false; // in another server
	const channel = await client.channels.fetch(channelId).catch(() => null);
	return channel?.guildId === guild.id;
}

/**
 * Read and check the whole import file without changing anything. Throws if the file can't be imported;
 * fixes what can be fixed (references to other servers' channels and roles) with a warning.
 * @param {object} options
 * @param {import('client')} options.client
 * @param {import('unzipper').File[]} options.files
 * @param {import('discord.js').Guild} options.guild
 * @param {object} options.userLog
 */
async function readImport({
	client, files, guild, userLog,
}) {
	const id = guild.id;
	userLog.info('Reading settings.json');
	const settingsFile = files.find(f => f.path === 'settings.json');
	if (!settingsFile) throw new Error('settings.json is missing');
	if (settingsFile.uncompressedSize > MAX_SETTINGS_SIZE) throw new Error('settings.json is too large');
	const ticketsFile = files.find(f => f.path === 'tickets.jsonl');
	if (!ticketsFile) throw new Error('tickets.jsonl is missing');
	// `settingsJSON` is frozen, `settings` can be mutated
	const settingsJSON = parseJSON(await settingsFile.buffer());
	if (!settingsJSON || typeof settingsJSON !== 'object') throw new Error('settings.json is not valid JSON');
	Object.freeze(settingsJSON);
	if (!Array.isArray(settingsJSON.categories) || !Array.isArray(settingsJSON.tags)) throw new Error('settings.json is not a valid export');

	// only known fields are copied so the file can't write to other guilds' data
	const settings = sanitize(settingsJSON, schemas.guildSettings);
	delete settings.webhookSecret; // never exported; it must be set again
	// a backup from another server can't let its roles into this server's dashboard
	if (settings.dashboardRoles) {
		settings.dashboardRoles = readDashboardRoles(settings.dashboardRoles, canBeDashboardRole(guild));
	}
	// the bot only posts in this server's channels
	for (const field of ['logChannel', 'transcriptChannel']) {
		if (settings[field] && !inGuild(guild, settings[field], [ChannelType.GuildText, ChannelType.GuildAnnouncement])) {
			userLog.warn(`The ${field === 'logChannel' ? 'log' : 'transcript'} channel isn't in this server, so it has been turned off`);
			settings[field] = null;
		}
	}
	if (Array.isArray(settings.autoTag)) settings.autoTag = settings.autoTag.filter(channelId => inGuild(guild, channelId));
	// role limits on buttons with another server's roles would keep everyone without Manage Server from using them
	if (settings.buttons) {
		let dropped = 0;
		for (const [name, button] of Object.entries(settings.buttons)) {
			for (const list of ['allow', 'deny']) {
				if (!button[list]) continue;
				const roles = button[list].filter(roleId => guild.roles.cache.has(roleId));
				dropped += button[list].length - roles.length;
				if (roles.length) button[list] = roles;
				else delete button[list];
			}
			if (Object.keys(button).length === 0) delete settings.buttons[name];
		}
		if (dropped > 0) userLog.warn(`Removed ${dropped} roles that aren't in this server from the buttons' role limits; check the limits in the settings`);
	}
	if (settings.webhookUrl) userLog.warn('The webhook secret (if there was one) must be set again');
	settings.tags = settingsJSON.tags.map(raw => {
		const tag = sanitize(raw, schemas.tag);
		if (tag.regex && !checkTagPattern(tag.regex, tag.matchType).ok) {
			userLog.warn(`Removed the unsafe or invalid pattern from the "${tag.name}" tag`);
			tag.regex = null;
		}
		return tag;
	});
	const tagNames = new Set();
	for (const tag of settings.tags) {
		if (tagNames.has(tag.name)) throw new Error(`settings.json has more than one "${tag.name}" tag`);
		tagNames.add(tag.name);
	}

	// questions get new IDs so a server can be copied to another one on the same instance
	// (the old IDs would still be in use); answers are mapped to the new IDs
	const questionMap = new Map();
	const categoryIds = new Set();
	const categories = settingsJSON.categories.map((raw, i) => {
		const oldId = raw?.id;
		if (!Number.isSafeInteger(oldId)) throw new Error(`Category ${i + 1} in settings.json has no valid ID`);
		if (categoryIds.has(oldId)) throw new Error(`settings.json has more than one category with ID ${oldId}`);
		categoryIds.add(oldId);
		const {
			data,
			questions,
		} = sanitizeCategory(raw);
		if (!data.name) throw new Error(`Category ${oldId} in settings.json has no name`);
		// channels from a backup of another server can't be used here
		const needsDiscordCategory = !inGuild(guild, data.discordCategory, [ChannelType.GuildCategory]);
		if (needsDiscordCategory) {
			userLog.warn(`The "${data.name}" category's Discord category isn't in this server, so a new one will be created`);
			data.discordCategory = undefined;
		}
		if (data.claimedCategory && !inGuild(guild, data.claimedCategory, [ChannelType.GuildCategory])) {
			userLog.warn(`The "${data.name}" category's claimed tickets category isn't in this server, so claimed tickets aren't moved`);
			data.claimedCategory = null;
		}
		if (Array.isArray(data.fallbackCategories)) {
			data.fallbackCategories = data.fallbackCategories.filter(channelId => inGuild(guild, channelId, [ChannelType.GuildCategory]));
		}
		if (data.threadParent && !inGuild(guild, data.threadParent, [ChannelType.GuildText])) {
			userLog.warn(`The "${data.name}" category's thread channel isn't in this server, so it uses channels instead`);
			data.channelType = 'CHANNEL';
			data.threadParent = null;
		}
		if (data.channelType === 'THREAD' && !data.threadParent) data.channelType = 'CHANNEL';
		// drops roles that aren't in this server; the channels have been checked above
		checkCategoryRefs(guild, data, channelId => client.channels.cache.get(channelId));
		data.channelName ||= 'ticket-{num}';
		data.questions = (questions ?? []).map(question => {
			const newId = randomUUID();
			if (question.id) questionMap.set(question.id, newId);
			return {
				...question,
				id: newId,
			};
		});
		return {
			data,
			needsDiscordCategory,
			oldId,
		};
	});

	userLog.info('Reading tickets.jsonl');
	const lines = createInterface({
		crlfDelay: Infinity,
		input: ticketsFile.stream(),
	});
	// tickets are checked against the old category IDs; they're mapped to the new ones in writeImport
	const categoryMap = new Map([...categoryIds].map(categoryId => [categoryId, categoryId]));
	const ticketsPromises = [];
	let lineNumber = 0;
	for await (const line of lines) {
		lineNumber++;
		if (!line.trim()) continue;
		const n = lineNumber;
		// do not await in the loop; a failure is kept as a value (and thrown below), because a rejected promise
		// would have no handler until the whole file has been read
		ticketsPromises.push(
			// queue() returns a thenable without catch()
			Promise.resolve(pool.queue(worker => worker.importTicket(line, id, categoryMap, questionMap))).then(
				result => ({ result }),
				error => ({ error: new Error(`tickets.jsonl line ${n}: ${error.message ?? error}`) }),
			),
		);
	}
	const settled = await Promise.all(ticketsPromises);
	const failed = settled.find(ticket => ticket.error);
	if (failed) throw failed.error;
	const allResolved = settled.map(ticket => ticket.result);

	const ticketIds = new Set();
	const numbers = new Set();
	for (const [ticket] of allResolved) {
		if (ticketIds.has(ticket.id)) throw new Error(`tickets.jsonl has ticket ${ticket.id} more than once`);
		if (numbers.has(ticket.number)) throw new Error(`tickets.jsonl has more than one ticket #${ticket.number}`);
		ticketIds.add(ticket.id);
		numbers.add(ticket.number);
	}

	// ticket IDs are channel IDs, so they're unique across guilds; skip tickets that another server on this
	// instance already has (e.g. copying a server) instead of failing the whole import. This server's own tickets
	// are replaced.
	const existing = new Set((await client.prisma.ticket.findMany({
		select: { id: true },
		where: {
			guildId: { not: id },
			id: { in: [...ticketIds] },
		},
	})).map(ticket => ticket.id));
	if (existing.size > 0) userLog.warn(`Skipped ${existing.size} tickets that are already stored on this instance`);
	// A ticket's ID is its channel's ID, and the bot acts on that channel (it archives its messages, sends
	// replies from the portal to it, and deletes it when the ticket closes). An edited file must not be able to
	// point an open ticket at another server's channel, so a ticket only stays open if its channel is in this
	// server; the rest are imported as closed tickets (their archives are kept).
	const tickets = allResolved.filter(([ticket]) => !existing.has(ticket.id));
	const open = tickets.filter(([ticket]) => ticket.open !== false);
	let closedCount = 0;
	for (let i = 0; i < open.length; i += FETCH_CONCURRENCY) {
		const batch = open.slice(i, i + FETCH_CONCURRENCY);
		const own = await Promise.all(batch.map(([ticket]) => isOwnChannel(client, guild, ticket.id)));
		for (const [j, [ticket]] of batch.entries()) {
			if (own[j]) continue;
			ticket.open = false;
			ticket.closedAt ??= new Date();
			closedCount++;
		}
	}
	if (closedCount > 0) userLog.warn(`Closed ${closedCount} open tickets whose channels aren't in this server`);
	const importedIds = new Set(tickets.map(([ticket]) => ticket.id));
	for (const [ticket] of tickets) {
		// tickets can only reference other tickets from the same import
		if (ticket.referencesTicket && !importedIds.has(ticket.referencesTicket.connect.id)) delete ticket.referencesTicket;
	}
	userLog.success(`Checked settings.json and ${tickets.length} tickets`);

	const polls = await readPolls({
		client,
		files,
		guild,
		userLog,
	});

	return {
		categories,
		polls,
		settings,
		tickets,
	};
}

/**
 * Read and check the polls (exports from before polls existed don't have any). Polls that this server already has are
 * left out, because this server's own polls are kept (see writeImport).
 * @param {object} options see readImport
 */
async function readPolls({
	client, files, guild, userLog,
}) {
	const file = files.find(f => f.path === 'polls.jsonl');
	if (!file) return [];
	const lines = createInterface({
		crlfDelay: Infinity,
		input: file.stream(),
	});
	const polls = new Map();
	let lineNumber = 0;
	for await (const line of lines) {
		lineNumber++;
		if (!line.trim()) continue;
		let entry;
		try {
			entry = parsePoll(line, channelId => inGuild(guild, channelId));
		} catch (error) {
			throw new Error(`polls.jsonl line ${lineNumber}: ${error.message}`);
		}
		if (polls.has(entry.poll.id)) throw new Error(`polls.jsonl has poll ${entry.poll.id} more than once`);
		polls.set(entry.poll.id, entry);
	}
	const existing = await client.prisma.poll.findMany({
		select: { id: true },
		where: { id: { in: [...polls.keys()] } },
	});
	for (const { id } of existing) polls.delete(id);
	if (existing.length > 0) userLog.info(`Skipped ${existing.length} polls that are already stored on this instance`);
	return [...polls.values()];
}

/**
 * Replace the server's data with a checked import (see readImport), in a transaction.
 * @param {import('@prisma/client').Prisma.TransactionClient} tx
 * @param {string} id the guild
 * @param {Awaited<ReturnType<typeof readImport>>} plan
 */
async function writeImport(tx, id, plan) {
	const ownPolls = await takePolls(tx, id); // who voted in them must not be lost
	// deleteMany so importing into a guild with no settings row yet doesn't fail; deleting the guild deletes its
	// categories, tickets and everything else (cascades)
	await tx.guild.deleteMany({ where: { id } });
	await tx.guild.create({
		data: {
			...plan.settings,
			id,
			tags: { createMany: { data: plan.settings.tags } },
		},
		// select ID so it doesn't return everything else
		select: { id: true },
	});
	await writePolls(tx, id, [...ownPolls, ...plan.polls]);
	const categoryMap = new Map();
	for (const category of plan.categories) {
		const created = await tx.category.create({
			data: {
				...category.data,
				guild: { connect: { id } },
				questions: { createMany: { data: category.data.questions } },
			},
			select: { id: true },
		});
		category.newId = created.id;
		categoryMap.set(category.oldId, created.id);
	}
	const messages = [];
	for (const [ticket, ticketMessages] of plan.tickets) {
		if (ticket.category) ticket.category = { connect: { id: categoryMap.get(ticket.category.connect.id) } };
		await tx.ticket.create({
			data: ticket,
			select: { id: true },
		});
		messages.push(...ticketMessages);
	}
	if (messages.length > 0) await tx.archivedMessage.createMany({ data: messages });
}

/**
 * Forget what the bot has cached about a server's data after an import replaced it.
 * @param {import('client')} client
 * @param {string} id the guild
 * @param {object} plan the import (see readImport), with `before`: the server's categories and open tickets
 */
async function forgetCachedData(client, id, plan) {
	// ticket numbers continue from the imported tickets' (a stale number would clash with an imported ticket)
	delete client.tickets.$numbers[id];
	client.tickets.archiver.forget();
	forgetGuildSettings(); // the writes were in a transaction, so the old settings could be read until it ended
	const categoryIds = [
		...(plan.before?.categories ?? []).map(category => category.id),
		...plan.categories.map(category => category.newId),
	];
	for (const categoryId of categoryIds) {
		delete client.tickets.$count.categories[categoryId]; // open tickets are counted again
		await client.keyv.delete(`cache/category+guild+questions:${categoryId}`);
	}
	const ticketIds = [
		...(plan.before?.tickets ?? []).map(ticket => ticket.id),
		...plan.tickets.filter(([ticket]) => ticket.open !== false).map(([ticket]) => ticket.id),
	];
	for (const ticketId of ticketIds) await client.keyv.delete(`cache/ticket+category+feedback+guild:${ticketId}`);
	await client.keyv.delete(`cache/guild-tags:${id}`);
	await client.keyv.delete(`cache/stats/guild:${id}`);
}

// put would be better but forms can only get or post
module.exports.post = fastify => ({
	/**
	 *
	 * @param {import('fastify').FastifyRequest} req
	 * @param {import('fastify').FastifyReply} res
	 */
	handler: async (req, res) => {
		/** @type {import('client')} */
		const client = req.routeOptions.config.client;
		const id = req.params.guild;
		const guild = client.guilds.cache.get(id);
		const member = await guild.members.fetch(req.user.id);

		client.log.info(`${member.user.username} is importing data to "${guild.name}"`);

		const [zFile] = await req.saveRequestFiles({
			limits: {
				fields: 1,
				files: 1,
			},
		});

		res.raw.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });

		const userLog = {
			error(string) {
				this.write('text-red-500 font-bold', 'text-red-700 dark:text-red-200', 'ERROR', string);
			},
			info(string) {
				this.write('text-cyan-500', 'text-cyan-700 dark:text-cyan-200', 'INFO', string);
			},
			success(string) {
				this.write('text-green-500', 'text-green-700 dark:text-green-200', 'SUCCESS', string);
			},
			warn(string) {
				this.write('text-orange-500', 'text-orange-700 dark:text-orange-200', 'WARN', string);
			},
			write(style1, style2, prefix, string) {
				res.raw.write(`<p><span class="${style1}">[${prefix}]</span> <span class="${style2}">${escapeHTML(string)}</span></p>`);
			},
		};

		// once the transaction has committed, the server's data has been replaced, whatever happens afterwards
		let committed = false;
		try {
		// comment needs to be less than 512B
			const zip = await unzipper.Open.file(zFile.filepath, { tailSize: 512 });
			const { files } = zip;
			const comment = parseJSON(zip.comment);
			client.log.info('Import comment', comment);
			if (comment) {
				userLog.info(`v${comment.version} -> v${pkg.version}`);
			} else {
				userLog.warn('Comment is not parsable');
			}

			// Nothing is changed until the whole file has been read and checked, and then everything is replaced in
			// one transaction, so a bad or edited file can't leave the server with half (or none) of its data.
			const plan = await readImport({
				client,
				files,
				guild,
				userLog,
			});

			// new Discord categories for ticket categories whose category isn't in this server (e.g. a backup of
			// another server); the only change made outside the transaction, so they're removed if it fails
			const createdChannels = [];
			try {
				for (const category of plan.categories.filter(c => c.needsDiscordCategory)) {
					const channel = await guild.channels.create({
						name: category.data.name,
						permissionOverwrites: [
							{
								deny: ['ViewChannel'],
								id: guild.roles.everyone,
							},
							{
								allow: CATEGORY_ALLOW,
								id: client.user.id,
							},
							...(category.data.staffRoles ?? []).map(roleId => ({
								allow: CATEGORY_ALLOW,
								id: roleId,
							})),
						],
						reason: `Tickets category imported by ${member.user.username}`,
						type: ChannelType.GuildCategory,
					});
					createdChannels.push(channel);
					category.data.discordCategory = channel.id;
					userLog.info(`Created a Discord category for "${category.data.name}"`);
				}

				// what's cached about the old data, to forget once it's replaced
				const before = await client.prisma.guild.findUnique({
					select: {
						categories: { select: { id: true } },
						tickets: {
							select: { id: true },
							where: { open: true },
						},
					},
					where: { id },
				});

				userLog.info('Replacing the server\'s data');
				await client.prisma.$transaction(tx => writeImport(tx, id, plan), {
					maxWait: 10_000,
					timeout: TRANSACTION_TIMEOUT + plan.tickets.length * TRANSACTION_TIME_PER_TICKET,
				});
				committed = true;
				plan.before = before;
			} catch (error) {
				for (const channel of createdChannels) await channel.delete?.().catch(() => {});
				throw Object.assign(error, { rolledBack: true });
			}
			for (const category of plan.categories) {
				userLog.info(`"${category.data.name}" ID ${category.oldId} -> ${category.newId}`);
			}
			userLog.success(`Imported general settings, ${plan.settings.tags.length} tags, ${plan.categories.length} categories, ${plan.tickets.length} tickets and ${plan.polls.length} polls`);

			// the old categories (and their staff roles), tags and tickets are gone
			const staffRoles = await updateStaffRoles(guild);
			if (req.user.accessToken) {
				await updateCommandPermissions(guild, req.user.accessToken, staffRoles).catch(error => client.log.warn(error));
			}
			await forgetCachedData(client, id, plan);
			userLog.success('(DONE) All data has been imported');

		} catch (error) {
			client.log.error(error);
			userLog.error(error.message ?? String(error));
			if (committed) {
				userLog.error('The data has been imported, but the bot couldn\'t refresh everything it had cached. Restart the bot if anything is out of date.');
			} else {
				userLog.error(error.rolledBack
					? 'The import was rolled back. Nothing was changed.'
					: 'The file was not imported. Nothing was changed.');
			}
		} finally {
			res.raw.end();
		}
	},
	onRequest: [fastify.authenticate, fastify.isOwner],
});
