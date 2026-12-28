#!/usr/bin/env node
/**
 * Run a console command (the ones you can type in the bot's terminal) in the running bot, without attaching to it:
 *   tickets commands publish                      (inside the container; the image puts `tickets` on the PATH)
 *   docker compose exec bot tickets commands publish
 *   podman compose exec bot tickets commands publish
 *   node scripts/console commands publish         (without Docker, as the user the bot runs as)
 * The bot's logs are shown until the command has finished.
 */
/* eslint-disable no-console */
const net = require('net');
const os = require('os');
const { join } = require('path');

// the same path as src/lib/console-socket.js (not required from there, so this doesn't load the logger)
const path = join(os.tmpdir(), `discord-tickets-${typeof process.getuid === 'function' ? process.getuid() : 'user'}`, 'console.sock');
const line = process.argv.slice(2).join(' ').trim() || 'help';

const socket = net.connect(path);
socket.setEncoding('utf8');
socket.on('connect', () => socket.write(line + '\n'));
socket.on('data', data => process.stdout.write(data));
socket.on('end', () => process.exit(0));
socket.on('error', error => {
	if (error.code === 'ENOENT' || error.code === 'ECONNREFUSED') {
		console.error('The bot isn\'t running (or is still starting), so there is nothing to send the command to.');
		console.error(`(No bot is listening on ${path}. Run this as the same user as the bot: in the container, that is the default.)`);
	} else if (error.code === 'EACCES') {
		console.error(`Permission denied: run this as the same user as the bot (${path}).`);
	} else {
		console.error(error.message);
	}
	process.exit(1);
});
