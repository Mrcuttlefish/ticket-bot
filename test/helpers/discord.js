/**
 * Small fakes of the discord.js objects the bot uses. They record what the bot sends so tests can check it,
 * and only implement what the code under test needs. Snowflakes are generated so IDs pass validation.
 */

const {
	ChannelType,
	Collection,
	MessageFlagsBitField,
	OverwriteType,
	PermissionsBitField,
} = require('discord.js');

let next = 100000000000000000n;
const snowflake = () => String(++next);

function makeRole(guild, {
	id = snowflake(), name = 'role', position = 1, permissions = 0n, managed = false,
} = {}) {
	const role = {
		colour: 0,
		comparePositionTo: other => role.position - (other?.position ?? 0),
		createdAt: new Date(),
		hexColor: '#000000',
		guild,
		id,
		managed,
		name,
		permissions: new PermissionsBitField(permissions),
		position,
		toString: () => `<@&${id}>`,
	};
	guild.roles?.cache.set(id, role);
	return role;
}

function makeUser({
	id = snowflake(), username = 'user', bot = false,
} = {}) {
	return {
		avatar: null,
		bot,
		discriminator: '0',
		displayAvatarURL: () => `https://cdn.discordapp.com/embed/avatars/0.png#${id}`,
		globalName: username,
		id,
		tag: username,
		toString: () => `<@${id}>`,
		username,
	};
}

function makeMember(guild, {
	user = makeUser(), roles = [], admin = false, timedOut = false, status = 'online', permissions = 0n,
} = {}) {
	const member = {
		displayAvatarURL: () => user.displayAvatarURL(),
		displayName: user.globalName,
		dms: [],
		guild,
		id: user.id,
		isCommunicationDisabled: () => timedOut,
		permissions: new PermissionsBitField((admin ? PermissionsBitField.Flags.ManageGuild : 0n) | BigInt(permissions)),
		presence: { status },
		roles: {
			add: async ids => {
				for (const id of [ids].flat()) member.roles.cache.set(id, guild.roles.cache.get(id) ?? makeRole(guild, { id }));
				return member;
			},
			cache: new Collection(roles.map(id => [id, guild.roles.cache.get(id) ?? makeRole(guild, { id })])),
			get highest() {
				return [...member.roles.cache.values()].sort((a, b) => b.position - a.position)[0] ?? guild.roles.everyone;
			},
			hoist: null,
			remove: async ids => {
				for (const id of [ids].flat()) member.roles.cache.delete(id);
				return member;
			},
		},
		send: async payload => {
			member.dms.push(payload);
			return {};
		},
		toString: () => `<@${user.id}>`,
		user,
	};
	guild.members.cache.set(member.id, member);
	return member;
}

function makeMessage(channel, {
	id = snowflake(), author = channel.client.user, content = '', payload = {},
} = {}) {
	const message = {
		...payload,
		reply: async data => channel.send(data),
		attachments: new Collection(),
		author,
		channel,
		channelId: channel.id,
		cleanContent: content,
		components: payload.components ?? [],
		content: payload.content ?? content,
		createdAt: new Date(),
		createdTimestamp: Date.now(),
		deleted: false,
		delete: async () => {
			message.deleted = true;
			channel.messages.cache.delete(message.id);
			return message;
		},
		edit: async data => {
			Object.assign(message, data);
			channel.edits.push({
				data,
				id: message.id,
			});
			return message;
		},
		embeds: payload.embeds ?? [],
		flags: new MessageFlagsBitField(payload.flags ?? 0),
		guild: channel.guild,
		id,
		member: channel.guild.members.cache.get(author.id) ?? null,
		mentions: {
			channels: new Collection(),
			members: new Collection(),
			roles: new Collection(),
			users: new Collection(),
		},
		pin: async () => {
			message.pinned = true;
			return message;
		},
		pinned: false,
		react: async () => {},
		unpin: async () => {
			message.pinned = false;
			return message;
		},
		reference: null,
		stickers: new Collection(),
		system: false,
		url: `https://discord.com/channels/${channel.guild.id}/${channel.id}/${id}`,
	};
	channel.messages.cache.set(message.id, message);
	return message;
}

/**
 * A permission overwrite like discord.js's: `allow` and `deny` have `has(permission)`.
 * @param {object} guild
 * @param {string} id
 * @param {{ allow?: string[], deny?: string[], type?: number }} [options]
 */
function makeOverwrite(guild, id, {
	allow = [], deny = [], type,
} = {}) {
	const allowed = new Set(allow);
	const denied = new Set(deny);
	return {
		allow: {
			has: permission => allowed.has(permission),
			set: allowed,
		},
		deny: {
			has: permission => denied.has(permission),
			set: denied,
		},
		id,
		type: type ?? (guild.roles.cache.has(id) ? OverwriteType.Role : OverwriteType.Member),
	};
}

function makeTextChannel(guild, {
	id = snowflake(), name = 'channel', parentId = null, topic = null,
} = {}) {
	const channel = {
		client: guild.client,
		createdAt: new Date(),
		deletable: true,
		delete: async reason => {
			channel.deleted = true;
			channel.deleteReason = reason;
			guild.channels.cache.delete(channel.id);
			guild.client.channels.cache.delete(channel.id);
		},
		deleted: false,
		edit: async data => Object.assign(channel, data),
		edits: [],
		guild,
		guildId: guild.id,
		id,
		isTextBased: () => true,
		members: new Collection(),
		messages: {
			cache: new Collection(),
			delete: async messageId => channel.messages.cache.get(messageId?.id ?? messageId)?.delete(),
			fetch: async options => {
				if (typeof options === 'string') {
					const found = channel.messages.cache.get(options);
					if (!found) throw new Error('Unknown Message');
					return found;
				}
				return new Collection([...channel.messages.cache.entries()].reverse().slice(0, options?.limit ?? 50));
			},
			fetchPinned: async () => channel.messages.cache.filter(m => m.pinned),
		},
		name,
		parentId,
		// everything, unless a test says otherwise
		permissionsFor: () => new PermissionsBitField(PermissionsBitField.All),
		permissionOverwrites: {
			cache: new Collection(),
			delete: async targetId => channel.permissionOverwrites.cache.delete(targetId),
			edit: async (target, options, overwriteOptions) => {
				const id = target?.id ?? target;
				const overwrite = channel.permissionOverwrites.cache.get(id) ?? makeOverwrite(guild, id, { type: overwriteOptions?.type });
				for (const [permission, value] of Object.entries(options)) {
					overwrite.allow.set.delete(permission);
					overwrite.deny.set.delete(permission);
					if (value === true) overwrite.allow.set.add(permission);
					if (value === false) overwrite.deny.set.add(permission);
				}
				channel.permissionOverwrites.cache.set(id, overwrite);
				return channel;
			},
			set: async overwrites => {
				channel.permissionOverwrites.cache = new Collection(overwrites.map(o => [o.id, o]));
			},
		},
		send: async payload => {
			if (typeof payload === 'string') payload = { content: payload };
			channel.sent.push(payload);
			return makeMessage(channel, { payload });
		},
		sent: [],
		setName: async value => (channel.name = value),
		setParent: async value => (channel.parentId = value?.id ?? value),
		setTopic: async value => (channel.topic = value),
		threads: {
			create: async options => {
				const thread = makeTextChannel(guild, { name: options.name });
				thread.type = options.type;
				thread.parentId = channel.id;
				thread.options = options;
				// like a ThreadChannel: members are added and removed, and it can be locked and archived
				thread.isThread = () => true;
				thread.locked = false;
				thread.archived = false;
				thread.members = {
					add: async id => {
						thread.members.cache.set(id, {
							guildMember: guild.members.cache.get(id),
							id,
						});
						return id;
					},
					cache: new Collection(),
					fetch: async () => thread.members.cache,
					remove: async id => {
						thread.members.cache.delete(id);
						return id;
					},
				};
				thread.setLocked = async (value = true) => (thread.locked = value);
				thread.setArchived = async (value = true) => (thread.archived = value);
				thread.setRateLimitPerUser = async value => (thread.rateLimitPerUser = value);
				channel.threads.created.push(thread);
				return thread;
			},
			created: [],
		},
		toString: () => `<#${id}>`,
		topic,
		type: ChannelType.GuildText,
	};
	guild.channels.cache.set(channel.id, channel);
	guild.client.channels.cache.set(channel.id, channel);
	if (parentId) guild.channels.cache.get(parentId)?.children.cache.set(channel.id, channel);
	return channel;
}

function makeCategoryChannel(guild, {
	id = snowflake(), name = 'Tickets', children = 0,
} = {}) {
	const category = {
		children: { cache: new Collection() },
		client: guild.client,
		guild,
		guildId: guild.id,
		id,
		name,
		type: ChannelType.GuildCategory,
	};
	guild.channels.cache.set(category.id, category);
	guild.client.channels.cache.set(category.id, category);
	for (let i = 0; i < children; i++) category.children.cache.set(snowflake(), {});
	return category;
}

function makeGuild(client, {
	id = snowflake(), name = 'Test server', ownerId = null,
} = {}) {
	const guild = {
		channels: {
			cache: new Collection(),
			create: async ({
				name: channelName, parent, permissionOverwrites = [], topic,
			}) => {
				const channel = makeTextChannel(guild, {
					name: channelName,
					parentId: parent?.id ?? parent ?? null,
					topic,
				});
				channel.permissionOverwrites.cache = new Collection(permissionOverwrites.map(o => [o.id, makeOverwrite(guild, o.id, o)]));
				guild.created.push(channel);
				return channel;
			},
			fetch: async channelId => guild.channels.cache.get(channelId) ?? null,
		},
		client,
		created: [],
		iconURL: () => null,
		id,
		members: {
			cache: new Collection(),
			fetch: async userId => {
				if (userId === undefined) return guild.members.cache;
				const member = guild.members.cache.get(userId?.id ?? userId);
				// like discord.js's DiscordAPIError for a user who isn't in the server
				if (!member) throw Object.assign(new Error('Unknown Member'), { code: 10007 });
				return member;
			},
		},
		name,
		ownerId,
		preferredLocale: 'en-GB',
		roles: { cache: new Collection() },
	};
	guild.roles.everyone = makeRole(guild, {
		id,
		name: '@everyone',
		position: 0,
	});
	guild.roles.cache.set(id, guild.roles.everyone);
	client.guilds.cache.set(guild.id, guild);
	if (client.user) {
		// the bot is a member of its servers, with a role near the top
		const botRole = makeRole(guild, {
			name: 'bot',
			position: 100,
		});
		guild.members.me = makeMember(guild, {
			roles: [botRole.id],
			user: client.user,
		});
	}
	return guild;
}

/**
 * A fake interaction that records every response.
 */
function makeInteraction({
	member, channel = null, clicks = [], customId = null, fields = {}, options = {}, type = 'button', message = null,
}) {
	const responses = [];
	const buttons = [];
	const record = kind => async data => {
		responses.push({
			data,
			kind,
		});
		if (kind === 'deferReply' || kind === 'deferUpdate') interaction.deferred = true;
		if (kind === 'reply' || kind === 'update') interaction.replied = true;
		const reply = {
			...data,
			// `clicks` are the customIds (objects) of buttons the user presses on replies, in order; none means a timeout
			awaitMessageComponent: async () => {
				if (clicks.length === 0) throw new Error('Collector received no interactions before ending with reason: time');
				const button = makeInteraction({
					channel,
					customId: JSON.stringify(clicks.shift()),
					member,
				});
				buttons.push(button);
				return button;
			},
			delete: async () => {},
			edit: async edited => Object.assign(reply, edited),
			id: snowflake(),
		};
		return reply;
	};
	const interaction = {
		buttons,
		channel,
		channelId: channel?.id,
		client: member.guild.client,
		customId,
		deferReply: record('deferReply'),
		deferUpdate: record('deferUpdate'),
		deferred: false,
		editReply: record('editReply'),
		// text answers are strings, menu answers are arrays of option values
		fields: {
			getStringSelectValues: name => {
				if (!Array.isArray(fields[name])) throw new Error(`No select menu "${name}"`);
				return fields[name];
			},
			getTextInputValue: name => (Array.isArray(fields[name]) ? '' : fields[name] ?? ''),
		},
		followUp: record('followUp'),
		guild: member.guild,
		guildId: member.guild.id,
		isButton: () => type === 'button',
		isChatInputCommand: () => type === 'command',
		isModalSubmit: () => type === 'modal',
		isStringSelectMenu: () => type === 'menu',
		member,
		message,
		options: {
			getBoolean: name => options[name] ?? null,
			getChannel: name => options[name] ?? null,
			getInteger: name => options[name] ?? null,
			getMember: name => options[name] ?? null,
			getRole: name => options[name] ?? null,
			getString: name => options[name] ?? null,
			getSubcommand: () => options.subcommand,
			getUser: name => options[name] ?? null,
		},
		replied: false,
		reply: record('reply'),
		responses,
		showModal: record('showModal'),
		update: record('update'),
		user: member.user,
	};
	return interaction;
}

/**
 * Run a discord.js Framework component (listener, button, command, modal) without registering it
 * @param {Function} Component the class
 * @param {object} client
 * @param {...any} args the arguments to `run`
 */
const runComponent = (Component, client, ...args) => Component.prototype.run.call({ client }, ...args);

/** The text of every embed title and description in a response or message payload */
const embedText = payload => (payload?.embeds ?? [])
	.map(e => {
		const data = e.data ?? e;
		return [data.title, data.description].filter(Boolean).join('\n');
	})
	.join('\n');

module.exports = {
	embedText,
	makeCategoryChannel,
	makeGuild,
	makeInteraction,
	makeMember,
	makeMessage,
	makeOverwrite,
	makeRole,
	makeTextChannel,
	makeUser,
	runComponent,
	snowflake,
};
