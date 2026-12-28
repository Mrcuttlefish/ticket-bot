/**
 * The message a poll is posted as. It's edited as votes come in, and when the poll closes.
 */

const {
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle: {
		Primary,
		Secondary,
	},
} = require('discord.js');
const ExtendedEmbedBuilder = require('../embed');

const BAR_LENGTH = 10;

/**
 * Whether a poll's results can be shown, to anyone and anywhere (Discord, the dashboard and its API).
 * @param {{ closedAt?: Date | null, results: string }} poll
 */
const showResults = poll => Boolean(poll.closedAt) || poll.results === 'LIVE';

/**
 * What an anonymous poll says about privacy: the server's own text, or the normal one.
 * @param {'message' | 'vote'} place on the poll itself, or in the reply to someone who voted
 */
const anonymousNotice = (settings, getMessage, place) =>
	settings.anonymousPollNotice || getMessage(`poll.${place}.anonymous`);

const toTimestamp = date => Math.floor(new Date(date).getTime() / 1000);

/**
 * @param {object} options
 * @param {object} options.poll
 * @param {{ counts: number[], voters: number }} options.tally votes per option, and how many members voted
 * @param {object} options.settings the guild's settings
 * @param {(key: string, ...args: any[]) => string} options.getMessage
 * @param {string | null} [options.iconURL]
 */
function buildPollMessage({
	getMessage, iconURL, poll, settings, tally,
}) {
	const visible = showResults(poll);
	const most = Math.max(...tally.counts);
	const lines = poll.options.map((option, i) => {
		const title = `**${i + 1}.** ${option}`;
		if (!visible) return title;
		const share = tally.voters ? tally.counts[i] / tally.voters : 0;
		const filled = Math.round(share * BAR_LENGTH);
		const winner = poll.closedAt && most > 0 && tally.counts[i] === most ? ' 🏆' : '';
		return `${title}${winner}\n${'▰'.repeat(filled)}${'▱'.repeat(BAR_LENGTH - filled)} ${Math.round(share * 100)}% (${tally.counts[i]})`;
	});

	const info = [];
	if (poll.closedAt) {
		info.push(getMessage('poll.message.closed', { timestamp: toTimestamp(poll.closedAt) }));
	} else {
		if (poll.maxChoices > 1) info.push(getMessage('poll.message.max_choices', { max: poll.maxChoices }));
		if (poll.closesAt) info.push(getMessage('poll.message.closes', { timestamp: toTimestamp(poll.closesAt) }));
		if (!visible) info.push(getMessage('poll.message.results_hidden'));
	}
	info.push(getMessage('poll.message.voters', tally.voters, { count: tally.voters }));
	if (poll.anonymous) {
		// a server's own text can have several lines, and each one needs the small text prefix
		info.push(...anonymousNotice(settings, getMessage, 'message').split('\n').filter(line => line.trim()));
	} else {
		info.push(getMessage('poll.message.named', { user: `<@${poll.createdById}>` }));
	}

	const buttons = [];
	if (!poll.closedAt) {
		buttons.push(...poll.options.map((option, i) =>
			new ButtonBuilder()
				.setCustomId(JSON.stringify({
					action: 'poll',
					option: i,
					poll: poll.id,
				}))
				.setStyle(Primary)
				.setLabel(option),
		));
	}
	const rows = [];
	for (let i = 0; i < buttons.length; i += 5) {
		rows.push(new ActionRowBuilder().setComponents(buttons.slice(i, i + 5)));
	}
	if (!poll.anonymous && visible) {
		rows.push(new ActionRowBuilder().setComponents(
			new ButtonBuilder()
				.setCustomId(JSON.stringify({
					action: 'poll-voters',
					poll: poll.id,
				}))
				.setStyle(Secondary)
				.setEmoji('👥')
				.setLabel(getMessage('poll.message.see_voters')),
		));
	}

	return {
		allowedMentions: { parse: [] },
		components: rows,
		embeds: [
			new ExtendedEmbedBuilder({
				iconURL,
				text: settings.footer,
			})
				.setColor(settings.primaryColour)
				.setTitle(`📊 ${poll.question}`)
				.setDescription(`${lines.join('\n')}\n\n${info.map(line => `-# ${line}`).join('\n')}`),
		],
	};
}

module.exports = {
	anonymousNotice,
	buildPollMessage,
	showResults,
};
