/**
 * Turns the embeds and components saved with an archived message into plain data for the archive portal.
 *
 * The archiver has always saved embeds as `{ ...embed }`, which for discord.js `Embed` objects is `{ data: {...} }`,
 * and components with their `toJSON()` (Discord API shape). Older archives (and the mock API) have flat embeds, so
 * both shapes are read. Messages sent with layout components (Components V2, e.g. the opening message when
 * `componentsV2` is on) have no content or embeds at all: their text is in the components.
 *
 * Only what the portal shows is kept, so nothing unexpected (custom IDs, interaction data) leaves the bot.
 */

const MAX_DEPTH = 4;
const MAX_ITEMS = 40;

const str = (value, max = 4000) => (typeof value === 'string' && value ? value.slice(0, max) : null);
const num = value => (Number.isFinite(value) ? value : null);

/** `attachment://name` and Discord CDN links; anything else is dropped */
function mediaUrl(media) {
	const url = typeof media === 'string' ? media : media?.url;
	if (typeof url !== 'string') return null;
	if (url.startsWith('attachment://')) return url;
	try {
		const { protocol } = new URL(url);
		return protocol === 'https:' || protocol === 'http:' ? url : null;
	} catch {
		return null;
	}
}

const emoji = value => (value && (value.name || value.id) ? {
	animated: Boolean(value.animated),
	id: /^\d{17,20}$/.test(String(value.id ?? '')) ? String(value.id) : null,
	name: str(value.name, 64),
} : null);

/**
 * @param {any} embed an archived embed (`{ data }` or flat)
 * @returns {object | null}
 */
function normaliseEmbed(embed) {
	if (!embed || typeof embed !== 'object') return null;
	const e = embed.data && typeof embed.data === 'object' ? embed.data : embed;
	const out = {
		author: e.author?.name ? {
			iconURL: mediaUrl(e.author.icon_url ?? e.author.iconURL),
			name: str(e.author.name, 256),
			url: mediaUrl(e.author.url),
		} : null,
		color: num(e.color),
		description: str(e.description),
		fields: (Array.isArray(e.fields) ? e.fields : []).slice(0, 25).map(f => ({
			inline: Boolean(f?.inline),
			name: str(f?.name, 256) ?? '',
			value: str(f?.value, 1024) ?? '',
		})),
		footer: e.footer?.text ? {
			iconURL: mediaUrl(e.footer.icon_url ?? e.footer.iconURL),
			text: str(e.footer.text, 2048),
		} : null,
		image: mediaUrl(e.image),
		thumbnail: mediaUrl(e.thumbnail),
		timestamp: str(e.timestamp, 64),
		title: str(e.title, 256),
		url: mediaUrl(e.url),
	};
	const empty = !out.author && !out.description && !out.fields.length && !out.footer && !out.image &&
		!out.thumbnail && !out.title;
	return empty ? null : out;
}

/**
 * @param {any[]} embeds
 * @returns {object[]}
 */
const normaliseEmbeds = embeds => (Array.isArray(embeds) ? embeds : []).map(normaliseEmbed).filter(Boolean);

function component(c, depth) {
	if (!c || typeof c !== 'object' || depth > MAX_DEPTH) return null;
	const d = c.data && typeof c.data === 'object' && c.type === undefined ? {
		...c.data,
		components: c.components,
	} : c;
	const children = list => (Array.isArray(list) ? list : []).slice(0, MAX_ITEMS)
		.map(child => component(child, depth + 1))
		.filter(Boolean);
	switch (d.type) {
	case 1: { // action row
		const items = children(d.components);
		return items.length ? {
			items,
			type: 'row',
		} : null;
	}
	case 2: // button; only link buttons keep a URL
		return {
			disabled: Boolean(d.disabled),
			emoji: emoji(d.emoji),
			label: str(d.label, 80),
			style: num(d.style) ?? 2,
			type: 'button',
			url: d.style === 5 ? mediaUrl(d.url) : null,
		};
	case 3: case 5: case 6: case 7: case 8: // select menus
		return {
			options: (Array.isArray(d.options) ? d.options : []).slice(0, 25).map(o => str(o?.label, 100)).filter(Boolean),
			placeholder: str(d.placeholder, 150),
			type: 'select',
		};
	case 9: { // section
		const accessory = component(d.accessory, depth + 1);
		return {
			accessory,
			items: children(d.components),
			type: 'section',
		};
	}
	case 10: // text display
		return str(d.content) ? {
			content: str(d.content),
			type: 'text',
		} : null;
	case 11: // thumbnail
		return mediaUrl(d.media) ? {
			description: str(d.description, 1024),
			type: 'thumbnail',
			url: mediaUrl(d.media),
		} : null;
	case 12: { // media gallery
		const items = (Array.isArray(d.items) ? d.items : []).slice(0, 10)
			.map(i => ({
				description: str(i?.description, 1024),
				url: mediaUrl(i?.media),
			}))
			.filter(i => i.url);
		return items.length ? {
			items,
			type: 'gallery',
		} : null;
	}
	case 13: // file
		return mediaUrl(d.file) ? {
			type: 'file',
			url: mediaUrl(d.file),
		} : null;
	case 14: // separator
		return {
			divider: d.divider !== false,
			spacing: d.spacing === 2 ? 'large' : 'small',
			type: 'separator',
		};
	case 17: { // container
		const items = children(d.components);
		return items.length ? {
			accentColor: num(d.accent_color ?? d.accentColor),
			items,
			spoiler: Boolean(d.spoiler),
			type: 'container',
		} : null;
	}
	default:
		return null;
	}
}

/**
 * @param {any[]} components archived components (API shape)
 * @returns {object[]}
 */
const normaliseComponents = components => (Array.isArray(components) ? components : [])
	.slice(0, MAX_ITEMS)
	.map(c => component(c, 0))
	.filter(Boolean);

module.exports = {
	normaliseComponents,
	normaliseEmbed,
	normaliseEmbeds,
};
