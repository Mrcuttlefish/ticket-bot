const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const util = require('node:util');
const dotenv = require('dotenv');
const YAML = require('yaml');
const {
	OLD_DEFAULT,
	parseSupers,
	warnAboutSupers,
} = require('../../src/lib/supers');

const ROOT = path.join(__dirname, '../..');

test('SUPER is a list of IDs: spaces, empty entries and repeats are ignored', () => {
	assert.deepEqual(parseSupers(undefined), []);
	assert.deepEqual(parseSupers(''), []);
	assert.deepEqual(parseSupers('123456789012345678'), ['123456789012345678']);
	assert.deepEqual(
		parseSupers(' 123456789012345678 , 223456789012345678,,123456789012345678, '),
		['123456789012345678', '223456789012345678'],
	);
});

const fakeClient = (supers, users = {}) => {
	const warnings = [];
	const client = {
		log: { warn: (...args) => warnings.push(util.format(...args)) },
		supers,
		users: {
			fetch: async id => {
				if (users[id]) return users[id];
				throw new Error('Unknown User');
			},
		},
	};
	return {
		client,
		warnings,
	};
};

test('no superusers, no warning', async () => {
	const {
		client, warnings,
	} = fakeClient([]);
	await warnAboutSupers(client);
	assert.deepEqual(warnings, []);
});

test('the startup warning names every superuser and says what they can do', async () => {
	const {
		client, warnings,
	} = fakeClient(['123456789012345678', '223456789012345678', 'me'], { '123456789012345678': { tag: 'alice' } });
	await warnAboutSupers(client);
	assert.equal(warnings.length, 1);
	assert.ok(warnings[0].startsWith(
		'SUPER makes alice (123456789012345678), 223456789012345678 (unknown user), "me" (not a Discord user ID) superusers.',
	), warnings[0]);
	assert.match(warnings[0], /rank above the owner in every server/);
	assert.match(warnings[0], /read every ticket/);
});

test('the old default, upstream\'s developer, gets a warning of its own', async () => {
	const {
		client, warnings,
	} = fakeClient([OLD_DEFAULT], { [OLD_DEFAULT]: { tag: 'eartharoid' } });
	await warnAboutSupers(client);
	assert.equal(warnings.length, 2);
	assert.ok(warnings[0].startsWith(`SUPER makes eartharoid (${OLD_DEFAULT}) a superuser.`), warnings[0]);
	assert.match(warnings[1], /upstream's developer, whom older versions made a superuser by default/);
});

test('new installs have no superuser', async t => {
	await t.test('the .env file the preinstall script writes', () => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tickets-preinstall-'));
		try {
			// a first install: no CI, no ENCRYPTION_KEY and no .env file
			execFileSync(process.execPath, [path.join(ROOT, 'scripts/preinstall.js')], {
				cwd: dir,
				env: { PATH: process.env.PATH },
				stdio: 'ignore',
			});
			const env = dotenv.parse(fs.readFileSync(path.join(dir, '.env')));
			assert.ok(env.ENCRYPTION_KEY, 'the script wrote the file');
			assert.equal(env.SUPER, '');
		} finally {
			fs.rmSync(dir, {
				force: true,
				recursive: true,
			});
		}
	});

	await t.test('docker-compose.yml', () => {
		const compose = YAML.parse(fs.readFileSync(path.join(ROOT, 'docker-compose.yml'), 'utf8'));
		assert.equal(compose.services.bot.environment.SUPER, '');
	});

	for (const egg of ['pelican', 'pterodactyl']) {
		await t.test(`the ${egg} egg`, () => {
			const { variables } = JSON.parse(fs.readFileSync(path.join(ROOT, `eggs/${egg}.json`), 'utf8'));
			assert.equal(variables.find(v => v.env_variable === 'SUPER').default_value, '');
		});
	}
});
