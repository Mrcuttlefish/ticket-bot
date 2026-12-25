/**
 * Average response times, resolution times and ratings. The database works them out, so the bot doesn't have to load
 * every closed ticket.
 */

const { Prisma } = require('@prisma/client');

/** The parts of the query that are different in each database. */
const DIALECTS = {
	mysql: {
		duration: (from, to) => `TIMESTAMPDIFF(MICROSECOND, ${from}, ${to}) / 1000`,
		quote: name => `\`${name}\``,
	},
	postgresql: {
		duration: (from, to) => `CAST(EXTRACT(EPOCH FROM (${to} - ${from})) * 1000 AS DOUBLE PRECISION)`,
		quote: name => `"${name}"`,
	},
	sqlite: {
		duration: (from, to) => {
			// Prisma stores dates as milliseconds; CURRENT_TIMESTAMP and other tools write text
			const ms = column => `(CASE typeof(${column}) WHEN 'integer' THEN ${column} ELSE (julianday(${column}) - 2440587.5) * 86400000.0 END)`;
			return `${ms(to)} - ${ms(from)}`;
		},
		quote: name => `"${name}"`,
	},
};

/**
 * @typedef {object} Averages
 * @property {number} avgRating 0 if there are no ratings
 * @property {number} avgResolutionTime in milliseconds, at least 1
 * @property {number} avgResponseTime in milliseconds, at least 1
 */

/**
 * @param {object} [row] a row of the query, if there were any tickets
 * @returns {Averages}
 */
const toAverages = row => ({
	avgRating: Number(row?.rating ?? 0),
	avgResolutionTime: Number(row?.resolution ?? 0) || 1,
	avgResponseTime: Number(row?.response ?? 0) || 1,
});

/**
 * The averages of closed tickets that got a response, for each category or server.
 * @param {import('@prisma/client').PrismaClient} prisma
 * @param {'categoryId' | 'guildId' | null} by what to group by (null: everything together)
 * @param {{ categoryId?: number, guildId?: string }} [where]
 * @param {object} [options]
 * @param {boolean} [options.rateAll] include the ratings of tickets without a response
 * @returns {Promise<Map<number | string | null, Averages>>}
 */
async function getGroupedAverages(prisma, by, where = {}, { rateAll = false } = {}) {
	const {
		duration, quote,
	} = DIALECTS[process.env.DB_PROVIDER] ?? DIALECTS.sqlite;
	const column = name => `t.${quote(name)}`;
	const answered = `${column('firstResponseAt')} IS NOT NULL`;
	const average = expression => `AVG(CASE WHEN ${answered} THEN ${expression} END)`;
	const rating = `f.${quote('rating')}`;
	const select = [
		`${by ? column(by) : 'NULL'} AS ${quote('group')}`,
		`${average(duration(column('createdAt'), column('firstResponseAt')))} AS ${quote('response')}`,
		`${average(duration(column('createdAt'), column('closedAt')))} AS ${quote('resolution')}`,
		`${rateAll ? `AVG(${rating})` : average(rating)} AS ${quote('rating')}`,
	].join(', ');
	const from = `${quote('tickets')} t LEFT JOIN ${quote('feedback')} f ON f.${quote('ticketId')} = ${column('id')}`;
	// only the values in `where` come from outside this function, and they're query parameters
	const conditions = [
		Prisma.raw(`${column('open')} = false`),
		...(rateAll ? [] : [Prisma.raw(answered)]),
		...Object.entries(where).map(([name, value]) => Prisma.sql`${Prisma.raw(column(name))} = ${value}`),
	];
	const rows = await prisma.$queryRaw`
		SELECT ${Prisma.raw(select)}
		FROM ${Prisma.raw(from)}
		WHERE ${Prisma.join(conditions, ' AND ')}
		${by ? Prisma.raw(`GROUP BY ${column(by)}`) : Prisma.empty}`;
	return new Map(rows.map(row => [typeof row.group === 'bigint' ? Number(row.group) : row.group, toAverages(row)]));
}

/**
 * The averages of all matching tickets together (see getGroupedAverages).
 * @param {import('@prisma/client').PrismaClient} prisma
 * @param {{ categoryId?: number, guildId?: string }} [where]
 * @param {{ rateAll?: boolean }} [options]
 * @returns {Promise<Averages>}
 */
async function getAverages(prisma, where, options) {
	return (await getGroupedAverages(prisma, null, where, options)).get(null) ?? toAverages();
}

module.exports = {
	getAverages,
	getGroupedAverages,
	toAverages,
};
