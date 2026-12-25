/**
 * Validation for new polls, shared by /poll and the dashboard's API.
 */

const {
	ValidationError, sanitize, types,
} = require('../validation');

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;
const MAX_QUESTION = 250; // embed titles can be 256 characters
const MAX_OPTION = 80; // the longest label a button can have
const MIN_DURATION = 60 * 1000; // polls that are due are closed every minute
const MAX_DURATION = 366 * 24 * 60 * 60 * 1000;
// LIVE: anyone can see the results while the poll is open; CLOSED: nobody can until it closes
const RESULTS = ['LIVE', 'CLOSED'];

const text = max => (value, field) => {
	const clean = types.string(value, field, { max: 4000 }).replace(/\s+/g, ' ').trim();
	if (!clean) throw new ValidationError(field, 'must not be empty');
	if (clean.length > max) throw new ValidationError(field, `must be at most ${max} characters`);
	return clean;
};

const options = (value, field) => {
	if (!Array.isArray(value) || value.length < MIN_OPTIONS || value.length > MAX_OPTIONS) {
		throw new ValidationError(field, `expected ${MIN_OPTIONS} to ${MAX_OPTIONS} options`);
	}
	const clean = value.map((option, i) => text(MAX_OPTION)(option, `${field}[${i}]`));
	if (new Set(clean.map(option => option.toLowerCase())).size !== clean.length) {
		throw new ValidationError(field, 'every option must be different');
	}
	return clean;
};

const results = (value, field) => {
	if (!RESULTS.includes(value)) throw new ValidationError(field, `expected one of ${RESULTS.join(', ')}`);
	return value;
};

const schema = {
	anonymous: { type: 'boolean' },
	channel: { type: 'snowflake' },
	duration: {
		nullable: true,
		options: {
			max: MAX_DURATION,
			min: MIN_DURATION,
		},
		type: 'int',
	},
	maxChoices: {
		options: {
			max: MAX_OPTIONS,
			min: 1,
		},
		type: 'int',
	},
	options: { type: options },
	question: { type: text(MAX_QUESTION) },
	results: {
		nullable: true,
		type: results,
	},
};

/**
 * @param {object} body
 * @returns {{ anonymous: boolean, channel: string, duration: number | null, maxChoices: number, options: string[], question: string, results: string }}
 */
function sanitizePoll(body) {
	const data = sanitize(body, schema);
	for (const field of ['anonymous', 'channel', 'options', 'question']) {
		if (data[field] === undefined) throw new ValidationError(field, 'is required');
	}
	data.duration ??= null;
	data.maxChoices ??= 1;
	if (data.maxChoices > data.options.length) throw new ValidationError('maxChoices', 'must not be more than the number of options');
	// watching an anonymous poll's results change can show who voted for what, so they're hidden until it closes
	// unless its creator chooses otherwise
	data.results ??= data.anonymous ? 'CLOSED' : 'LIVE';
	return data;
}

module.exports = {
	MAX_OPTION,
	MAX_OPTIONS,
	MAX_QUESTION,
	MIN_OPTIONS,
	RESULTS,
	sanitizePoll,
};
