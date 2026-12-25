/**
 * Fill placeholders in tag content (upstream #438).
 *
 * Supported: {user} (mention), {user.name}, {user.id}, {author} (mention of whoever triggered the tag),
 * {channel}, {server}, {ticket.number}, {ticket.creator} (mention), {ticket.topic}.
 * Unknown placeholders and ones without a value (e.g. ticket placeholders outside a ticket) are left as they are.
 *
 * @param {string} content
 * @param {object} context
 * @param {{ id: string, username?: string, displayName?: string }} [context.user] who the tag is for
 * @param {{ id?: string, mention?: string }} [context.author] who triggered the tag; `mention` is shown instead of a
 * mention of `id` (anonymous staff)
 * @param {{ id: string }} [context.channel]
 * @param {{ name: string }} [context.guild]
 * @param {{ number?: number, createdById?: string, creator?: string, topic?: string }} [context.ticket] `creator` is
 * shown instead of a mention of `createdById` (anonymous tickets)
 * @returns {string}
 */
function fillTagPlaceholders(content, {
	author, channel, guild, ticket, user,
} = {}) {
	const values = {
		'author': author && (author.mention ?? `<@${author.id}>`),
		'channel': channel && `<#${channel.id}>`,
		'server': guild?.name,
		'ticket.creator': ticket?.creator ?? (ticket?.createdById && `<@${ticket.createdById}>`),
		'ticket.number': ticket?.number,
		'ticket.topic': ticket?.topic,
		'user': user && (user.mention ?? `<@${user.id}>`),
		'user.id': user?.id,
		'user.name': user && (user.displayName ?? user.username),
	};
	return String(content).replace(/\{\s*([a-z.]+)\s*\}/gi, (match, key) => {
		const value = values[key.toLowerCase()];
		return value === undefined || value === null || value === '' ? match : String(value);
	});
}

/**
 * Validate a tag from the dashboard. A trigger is checked for its match type, which may come from the saved tag
 * when only the trigger changes.
 * @param {object} body
 * @param {string} [savedMatchType]
 * @returns {object}
 */
function sanitizeTag(body, savedMatchType = 'REGEX') {
	const {
		ValidationError, sanitize, schemas,
	} = require('./validation');
	const { checkTagPattern } = require('./security');
	const data = sanitize(body, schemas.tag);
	if (data.regex) {
		const result = checkTagPattern(data.regex, data.matchType ?? savedMatchType);
		if (!result.ok) throw new ValidationError('regex', result.reason);
	}
	return data;
}

/**
 * A guild's tags, cached for an hour (the tag routes clear the cache). Sorted with the longest patterns first.
 * @param {import('client')} client
 * @param {string} guildId
 * @returns {Promise<{ content: string, id: number, name: string, regex: string | null }[]>}
 */
async function getGuildTags(client, guildId) {
	const cacheKey = `cache/guild-tags:${guildId}`;
	let tags = await client.keyv.get(cacheKey);
	if (!tags) {
		tags = (await client.prisma.tag.findMany({
			select: {
				autoDm: true,
				content: true,
				id: true,
				matchType: true,
				name: true,
				regex: true,
			},
			where: { guildId },
		}))
			.sort((a, b) => (b.regex ? b.regex.length : 0) - (a.regex ? a.regex.length : 0));
		await client.keyv.set(cacheKey, tags, 60 * 60 * 1000);
	}
	return tags;
}

module.exports = {
	fillTagPlaceholders,
	getGuildTags,
	sanitizeTag,
};
