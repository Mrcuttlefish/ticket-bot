const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// the socket lives under os.tmpdir(), which follows TMPDIR, so each test run gets its own
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'console-socket-'));
process.env.TMPDIR = tmp;

const logger = require('../../src/lib/logger');
const consoleSocket = require('../../src/lib/console-socket');
const Commands = require('../../src/stdin/commands');

const cli = path.join(__dirname, '../../scripts/console.js');

function makeClient({
	ready = true, publish,
} = {}) {
	const client = {
		application: ready ? {} : null,
		commands: {
			components: new Map([['a', {}], ['b', {}], ['c', {}]]),
			publish: publish ?? (async () => new Map([['a', {}], ['b', {}], ['c', {}]])),
		},
		isReady: () => ready,
		log: logger({
			logs: {
				files: { enabled: false },
				level: 'info',
			},
		}),
		mods: new Map([['stdin', {}]]),
		stdin: { components: new Map() },
	};
	client.stdin.components.set('commands', new Commands(client, {}));
	return client;
}

function runCli(...args) {
	return new Promise(resolve => {
		execFile(process.execPath, [cli, ...args], {
			env: {
				...process.env,
				TMPDIR: tmp,
			},
		}, (error, stdout, stderr) => {
			resolve({
				code: error?.code ?? 0,
				stderr,
				stdout,
			});
		});
	});
}

test('`tickets commands publish` publishes and shows the result', async t => {
	let published = 0;
	const client = makeClient({
		publish: async () => {
			published++;
			await new Promise(resolve => setTimeout(resolve, 100)); // Discord takes a moment
			return new Map([['a', {}], ['b', {}], ['c', {}]]);
		},
	});
	const server = await consoleSocket.start(client);
	t.after(() => server?.close());
	assert.ok(server, 'the socket should be listening');

	const mode = fs.statSync(consoleSocket.socketPath()).mode;
	assert.equal(mode & 0o077, 0, 'only the bot\'s user can connect');
	assert.equal(fs.statSync(path.dirname(consoleSocket.socketPath())).mode & 0o077, 0);

	const {
		code, stdout,
	} = await runCli('commands', 'publish');
	assert.equal(code, 0);
	assert.equal(published, 1);
	assert.match(stdout, /Published 3 commands/);
});

test('unknown commands and a bot that is not connected yet get a clear message', async t => {
	const client = makeClient({ ready: false });
	const server = await consoleSocket.start(client);
	t.after(() => server?.close());

	let out = await runCli('nope');
	assert.match(out.stdout, /Unknown command "nope"/);

	out = await runCli('commands', 'publish');
	assert.match(out.stdout, /hasn't connected to Discord yet/);
});

test('a socket left by a stopped bot is replaced, and the CLI explains when no bot is running', async () => {
	const first = await consoleSocket.start(makeClient());
	await new Promise(resolve => first.close(resolve));
	fs.writeFileSync(consoleSocket.socketPath(), ''); // stale file, like after a container restart

	const second = await consoleSocket.start(makeClient());
	assert.ok(second);
	await new Promise(resolve => second.close(resolve));

	const {
		code, stderr,
	} = await runCli('commands', 'publish');
	assert.equal(code, 1);
	assert.match(stderr, /isn't running/);
});

test('a socket directory that other users can open is locked down first', async t => {
	const dir = path.dirname(consoleSocket.socketPath());
	fs.chmodSync(dir, 0o777);
	const server = await consoleSocket.start(makeClient());
	t.after(() => server?.close());
	assert.equal(fs.statSync(dir).mode & 0o077, 0);
});
