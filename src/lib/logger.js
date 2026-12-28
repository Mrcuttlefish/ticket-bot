const {
	ConsoleTransport,
	FileTransport,
	Logger,
} = require('leekslazylogger');
const DTF = require('@eartharoid/dtf');
const { short } = require('leeks.js');
const { format } = require('util');

const dtf = new DTF('en-GB');
const colours = {
	critical: ['&!4&f', '&!4&f'],
	debug: ['&1', '&9'],
	error: ['&4', '&c'],
	info: ['&3', '&b'],
	notice: ['&!6&0', '&!6&0'],
	success: ['&2', '&a'],
	verbose: ['&7', '&f'],
	warn: ['&6', '&e'],
};

const consoleFormat = log => {
	const timestamp = dtf.fill('YYYY-MM-DD HH:mm:ss', log.timestamp);
	const colour = colours[log.level.name];
	return format(
		short(`&f&!7 %s &r ${colour[0]}[%s]&r %s${colour[1]}%s&r`),
		timestamp,
		log.level.name.toUpperCase(),
		log.namespace ? short(`&d(${log.namespace.toUpperCase()})&r `) : '',
		log.content,
	);
};

// extra places that want the console's output for a while (the console socket, see console-socket.js)
const sinks = new Set();

/**
 * @param {(line: string) => void} sink
 * @returns {() => void} removes the sink
 */
const addSink = sink => {
	sinks.add(sink);
	return () => sinks.delete(sink);
};

const logger = config => {
	const transports = [
		new ConsoleTransport({
			format: consoleFormat,
			level: config.logs.level,
		}),
		{
			level: config.logs.level,
			write: log => {
				if (sinks.size === 0) return;
				const line = consoleFormat(log);
				for (const sink of sinks) {
					try {
						sink(line);
					} catch {
						sinks.delete(sink);
					}
				}
			},
		},
	];

	if (config.logs.files.enabled) {
		transports.push(
			new FileTransport({
				clean_directory: config.logs.files.keepFor,
				directory: config.logs.files.directory,
				format: '[{timestamp}] [{LEVEL}] ({NAMESPACE}) @{file}:{line}:{column} {content}',
				level: config.logs.level,
				name: 'Discord Tickets by eartharoid',
				timestamp: 'YYYY-MM-DD HH:mm:ss',
			}),
		);
	}

	return new Logger({
		namespaces: [
			'autocomplete',
			'buttons',
			'commands',
			'cron',
			'http',
			'listeners',
			'menus',
			'modals',
			'polls',
			'prisma',
			'settings',
			'tickets',
		],
		transports,
	});
};

module.exports = logger;
module.exports.addSink = addSink;

