const { SlashCommand } = require('@eartharoid/dbf');
const {
	ApplicationCommandOptionType,
	ChannelType,
	MessageFlags,
} = require('discord.js');
const ms = require('ms');
const ExtendedEmbedBuilder = require('../../lib/embed');
const { isStaff } = require('../../lib/users');
const { canManagePoll } = require('../../lib/polls/access');
const {
	MAX_OPTION, MAX_OPTIONS, MAX_QUESTION, MIN_OPTIONS, RESULTS,
} = require('../../lib/polls/options');

// choices rather than text, so there's no format to get wrong
const DURATIONS = ['10m', '1h', '4h', '12h', '1d', '3d', '7d', '14d', '30d'];

module.exports = class PollSlashCommand extends SlashCommand {
	constructor(client, options) {
		const name = 'poll';
		const root = `commands.slash.${name}`;
		// `key` is the option's key in the locale files, with a {number} for the poll's options
		const describe = (path, key, option, args = {}) => ({
			...option,
			description: client.i18n.getMessage(null, `${path}.${key}.description`, args),
			descriptionLocalizations: client.i18n.getAllMessages(`${path}.${key}.description`, args),
			name: client.i18n.getMessage(null, `${path}.${key}.name`, args),
			nameLocalizations: client.i18n.getAllMessages(`${path}.${key}.name`, args),
		});
		const option = (key, data, args) => describe(`${root}.options`, key, data, args);
		const choice = (key, value) => ({
			name: client.i18n.getMessage(null, key),
			nameLocalizations: client.i18n.getAllMessages(key),
			value,
		});
		const subcommand = (key, subOptions) => describe(`${root}.subcommands`, key, {
			options: subOptions,
			type: ApplicationCommandOptionType.Subcommand,
		});
		const pollOption = number => describe(root, 'option', {
			maxLength: MAX_OPTION,
			required: number <= MIN_OPTIONS,
			type: ApplicationCommandOptionType.String,
		}, { number });
		const numbers = Array.from({ length: MAX_OPTIONS }, (_, i) => i + 1);
		const existing = () => option('poll', {
			autocomplete: true,
			required: true,
			type: ApplicationCommandOptionType.String,
		});

		super(client, {
			...options,
			description: client.i18n.getMessage(null, `${root}.description`),
			descriptionLocalizations: client.i18n.getAllMessages(`${root}.description`),
			dmPermission: false,
			name,
			nameLocalizations: client.i18n.getAllMessages(`${root}.name`),
			options: [
				subcommand('create', [
					option('question', {
						maxLength: MAX_QUESTION,
						required: true,
						type: ApplicationCommandOptionType.String,
					}),
					// required, so nobody posts a named poll thinking it's anonymous
					option('anonymous', {
						required: true,
						type: ApplicationCommandOptionType.Boolean,
					}),
					...numbers.slice(0, MIN_OPTIONS).map(pollOption),
					...numbers.slice(MIN_OPTIONS).map(pollOption),
					option('duration', {
						choices: DURATIONS.map(duration => choice(`${root}.options.duration.choices.${duration}`, duration)),
						type: ApplicationCommandOptionType.String,
					}),
					option('results', {
						choices: RESULTS.map(value => choice(`${root}.options.results.choices.${value}`, value)),
						type: ApplicationCommandOptionType.String,
					}),
					option('choices', {
						maxValue: MAX_OPTIONS,
						minValue: 1,
						type: ApplicationCommandOptionType.Integer,
					}),
					option('channel', {
						channelTypes: [
							ChannelType.GuildText,
							ChannelType.GuildAnnouncement,
							ChannelType.PublicThread,
							ChannelType.PrivateThread,
							ChannelType.AnnouncementThread,
						],
						type: ApplicationCommandOptionType.Channel,
					}),
				]),
				subcommand('close', [existing()]),
				subcommand('delete', [existing()]),
			],
		});
	}

	/**
	 * @param {import("discord.js").ChatInputCommandInteraction} interaction
	 */
	async run(interaction) {
		/** @type {import("client")} */
		const client = this.client;

		// private, so the channel doesn't see who made an anonymous poll
		await interaction.deferReply({ flags: MessageFlags.Ephemeral });
		const settings = await client.prisma.guild.findUnique({
			select: {
				errorColour: true,
				locale: true,
				successColour: true,
			},
			where: { id: interaction.guild.id },
		});
		const getMessage = client.i18n.getLocale(settings.locale);
		const reply = (ok, title, description) => interaction.editReply({
			embeds: [
				new ExtendedEmbedBuilder()
					.setColor(ok ? settings.successColour : settings.errorColour)
					.setTitle(title)
					.setDescription(description),
			],
		});

		if (!(await isStaff(interaction.guild, interaction.user.id))) {
			return await reply(false, getMessage('commands.slash.poll.not_staff.title'), getMessage('commands.slash.poll.not_staff.description'));
		}

		const action = interaction.options.getSubcommand();
		if (action === 'create') {
			const duration = interaction.options.getString('duration');
			let poll;
			try {
				poll = await client.polls.create({
					input: {
						anonymous: interaction.options.getBoolean('anonymous', true),
						channel: interaction.options.getChannel('channel')?.id ?? interaction.channelId,
						duration: duration ? ms(duration) : null,
						maxChoices: interaction.options.getInteger('choices') ?? 1,
						options: Array.from({ length: MAX_OPTIONS }, (_, i) => interaction.options.getString(`option_${i + 1}`)).filter(Boolean),
						question: interaction.options.getString('question', true),
						results: interaction.options.getString('results'),
					},
					member: interaction.member,
				});
			} catch (error) {
				if (error.name !== 'ValidationError') throw error;
				return await reply(false, getMessage('commands.slash.poll.invalid.title'), error.message);
			}
			return await reply(
				true,
				getMessage('commands.slash.poll.created.title'),
				getMessage(`commands.slash.poll.created.description.${poll.anonymous ? 'anonymous' : 'named'}`, { url: `https://discord.com/channels/${poll.guildId}/${poll.channelId}/${poll.messageId}` }),
			);
		}

		const poll = await client.polls.get(interaction.guild.id, interaction.options.getString('poll', true));
		// the same answer for both, so it doesn't tell who didn't make an anonymous poll
		if (!poll || !canManagePoll(client, interaction.member, poll)) {
			return await reply(false, getMessage('commands.slash.poll.not_found.title'), getMessage('commands.slash.poll.not_found.description'));
		}
		if (action === 'close') await client.polls.close(poll, interaction.user.id);
		else await client.polls.delete(poll, interaction.user.id);
		const done = action === 'close' ? 'closed' : 'deleted';
		await reply(true, getMessage(`commands.slash.poll.${done}.title`), poll.question);
	}
};
