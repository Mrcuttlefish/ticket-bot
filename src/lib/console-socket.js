/**
 * A local socket for the console commands (`commands publish`, `sync`, ...), so they work without attaching to the
 * bot's terminal. `docker attach` / `podman attach` only work when the container was started with stdin open and a
 * TTY, and a container's "terminal" in Podman Desktop, Portainer or Cockpit is a new shell, not the bot's stdin.
 * Run `tickets <command>` (scripts/console.js) in the container instead, e.g.
 * `podman compose exec bot tickets commands publish`.
 *
 * The socket is in a directory only the bot's user can open, so only that user (or root) can run commands, and they
 * can already read the bot's token and database.
 */
const fs = require('fs');
const net = require('net');
const os = require('os');
const {
	dirname, join,
} = require('path');
const { addSink } = require('./logger');

const MAX_LINE = 4096;

const uid = () => (typeof process.getuid === 'function' ? process.getuid() : null);

// scripts/console.js builds the same path (without requiring this file, so it doesn't load the logger)
function socketPath() {
	return join(os.tmpdir(), `discord-tickets-${uid() ?? 'user'}`, 'console.sock');
}

/** Create the socket's directory (0700, owned by this user), refusing one that someone else controls */
function ensureDirectory(dir) {
	try {
		fs.mkdirSync(dir, { mode: 0o700 });
	} catch (error) {
		if (error.code !== 'EEXIST') throw error;
	}
	const stat = fs.lstatSync(dir);
	if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error(`${dir} is not a directory`);
	if (uid() !== null && stat.uid !== uid()) throw new Error(`${dir} is owned by another user`);
	if (stat.mode & 0o077) fs.chmodSync(dir, 0o700);
}

/** Resolve `true` if a bot is already listening on the socket */
function isListening(path) {
	return new Promise(resolve => {
		const socket = net.connect(path);
		socket.once('connect', () => {
			socket.destroy();
			resolve(true);
		});
		socket.once('error', () => resolve(false));
	});
}

/**
 * Run one line from a console client, sending the bot's logs back to it until the command has finished
 * @param {import('../client')} client
 * @param {string} line
 * @param {net.Socket} socket
 */
async function runLine(client, line, socket) {
	const args = line.trim().split(/\s+/g);
	const name = args.shift()?.toLowerCase();
	const send = text => {
		if (!socket.destroyed) socket.write(text + '\n');
	};
	if (!name) return send('Usage: tickets <command> [args], e.g. `tickets commands publish` (`tickets help` lists them)');

	const command = client.stdin.components.get(name);
	if (!command) return send(`Unknown command "${name}". Run \`tickets help\` to list the commands.`);

	const removeSink = addSink(send);
	try {
		client.log.info(`Running "${args.length ? `${name} ${args.join(' ')}` : name}" from the console socket`);
		await command.run(args);
	} catch (error) {
		client.log.warn(`Failed to run "${name}"`);
		client.log.error(error);
	} finally {
		// let anything the command logs just after it returns reach the client too
		await new Promise(resolve => setTimeout(resolve, 250));
		removeSink();
	}
}

/**
 * Listen for `tickets <command>`. Never throws: without the socket, the bot still works (and stdin still does).
 * @param {import('../client')} client
 * @returns {Promise<net.Server|null>}
 */
async function start(client) {
	if (process.platform === 'win32') return null; // Windows hosts run the bot in a console you can type in
	const path = socketPath();
	try {
		ensureDirectory(dirname(path));
		if (fs.existsSync(path)) {
			if (await isListening(path)) {
				client.log.warn(`Another bot is using ${path}, so \`tickets <command>\` runs commands there, not here`);
				return null;
			}
			fs.unlinkSync(path); // left by a bot that stopped (e.g. before a container restart)
		}
	} catch (error) {
		client.log.warn('The console socket (`tickets <command>`) is disabled:', error.message);
		return null;
	}

	const server = net.createServer(socket => {
		let buffer = '';
		socket.setEncoding('utf8');
		socket.on('error', () => {}); // the client went away; nothing to do
		socket.on('data', chunk => {
			if (buffer === null) return; // one command per connection
			buffer += chunk;
			const end = buffer.indexOf('\n');
			if (end === -1 && buffer.length <= MAX_LINE) return;
			const line = (end === -1 ? buffer : buffer.slice(0, end)).slice(0, MAX_LINE);
			buffer = null;
			runLine(client, line, socket).finally(() => socket.end());
		});
	});

	try {
		await new Promise((resolve, reject) => {
			server.once('error', reject);
			server.listen(path, () => {
				server.off('error', reject);
				resolve();
			});
		});
		fs.chmodSync(path, 0o600);
	} catch (error) {
		server.close();
		client.log.warn('The console socket (`tickets <command>`) is disabled:', error.message);
		return null;
	}
	server.on('error', error => client.log.warn('Console socket error:', error.message));
	server.unref(); // don't keep the process alive just for this
	client.log.verbose(`Console socket listening on ${path}`);
	return server;
}

module.exports = {
	runLine,
	socketPath,
	start,
};
