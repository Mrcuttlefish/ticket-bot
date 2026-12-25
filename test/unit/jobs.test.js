const { test } = require('node:test');
const assert = require('node:assert/strict');
const { startJob } = require('../../src/lib/jobs');

function makeClient() {
	const logs = [];
	return {
		log: {
			error: { cron: message => logs.push(message) },
			warn: { cron: message => logs.push(message) },
		},
		logs,
	};
}

test('a run is skipped while the last one is still going', async () => {
	const client = makeClient();
	let runs = 0;
	let finish;
	const job = startJob(client, 'test', () => {
		runs++;
		return new Promise(resolve => (finish = resolve));
	}, null, { now: true });
	assert.equal(runs, 1);
	assert.equal(await job.run(), false);
	assert.equal(runs, 1);
	assert.match(client.logs[0], /Skipped "test"/);
	finish();
	await new Promise(resolve => setImmediate(resolve));
	const next = job.run();
	finish();
	assert.equal(await next, true);
	assert.equal(runs, 2);
});

test('errors are logged and don\'t stop later runs', async () => {
	const client = makeClient();
	let fail = true;
	const job = startJob(client, 'test', async () => {
		if (fail) throw new Error('nope');
	}, null);
	assert.equal(await job.run(), false);
	assert.match(client.logs[0], /"test" failed/);
	assert.equal(client.logs[1].message, 'nope');
	fail = false;
	assert.equal(await job.run(), true);
});

test('it runs on the interval until it\'s stopped', t => {
	t.mock.timers.enable({ apis: ['setInterval'] });
	let runs = 0;
	const job = startJob(makeClient(), 'test', () => void runs++, 1000);
	assert.equal(runs, 0);
	t.mock.timers.tick(1000);
	assert.equal(runs, 1);
	job.stop();
	t.mock.timers.tick(5000);
	assert.equal(runs, 1);
});
