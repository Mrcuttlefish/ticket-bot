/* eslint-disable no-console */
require('dotenv').config();
const fs = require('fs-extra');
const util = require('util');
const exec = util.promisify(require('child_process').exec);
const { short } = require('leeks.js');
const {
	resolve, join,
} = require('path');

const fallback = { prisma: './node_modules/prisma/build/index.js' };

function pathify(path) {
	return resolve(__dirname, '../', path);
}

function log(...strings) {
	console.log(short('&9[postinstall]&r'), ...strings);
}

async function npx(cmd) {
	const parts = cmd.split(' ');
	// fallback for environments with no symlink/npx support (PebbleHost)
	if (!fs.existsSync(pathify(`./node_modules/.bin/${parts[0]}`))) {
		const x = parts.shift();
		cmd = 'node ' + fallback[x] + ' ' + parts.join(' ');
	} else {
		cmd = 'npx ' + cmd;
	}
	log(`> ${cmd}`);
	const {
		stderr,
		stdout,
	} = await exec(cmd, { cwd: pathify('./') }); // { env } = process.env
	if (stdout) console.log(stdout.toString());
	if (stderr) console.log(stderr.toString());
}

const providers = ['mysql', 'postgresql', 'sqlite'];
const provider = process.env.DB_PROVIDER;

if (!provider) {
	log('environment not set, exiting.');
	process.exit(0);
}

if (!providers.includes(provider)) throw new Error(`DB_PROVIDER must be one of: ${providers}`);

log(`provider=${provider}`);
log(`copying ${provider} schema & migrations`);

if (fs.existsSync(pathify('./prisma'))) {
	fs.rmSync('./prisma', {
		force: true,
		recursive: true,
	});
} else {
	fs.mkdirSync(pathify('./prisma'));
}
fs.copySync(pathify(`./db/${provider}`), pathify('./prisma')); // copy schema & migrations

if (provider === 'sqlite' && !process.env.DB_CONNECTION_URL) {
	process.env.DB_CONNECTION_URL = 'file:' + join(process.cwd(), './user/database.db');
	log(`set DB_CONNECTION_URL=${process.env.DB_CONNECTION_URL}`);
}

// Prisma's errors for a database server it can't reach, that timed out, or that closed the connection
const UNREACHABLE = /\bP10(01|02|17)\b/;
const DB_WAIT = 120_000;

// The database can still be starting when the bot does, e.g. on MySQL's first run with Docker Compose or Podman
// (which only runs healthchecks with systemd, so the bot can't rely on a compose file waiting for the database).
async function migrate() {
	const deadline = Date.now() + DB_WAIT;
	for (;;) {
		try {
			return await npx('prisma migrate deploy');
		} catch (error) {
			if (!UNREACHABLE.test(`${error.stdout}${error.stderr}`) || Date.now() >= deadline) throw error;
			log('the database isn\'t reachable yet, trying again in 3 seconds');
			await new Promise(done => setTimeout(done, 3_000));
		}
	}
}

(async () => {
	await npx('prisma generate');
	await migrate();
})();
