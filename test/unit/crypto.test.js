const {
	describe, it,
} = require('node:test');
const assert = require('node:assert/strict');
const Cryptr = require('cryptr');

const SECRET = 'test-encryption-key-that-is-at-least-48-characters-long';
process.env.ENCRYPTION_KEY ??= SECRET;
const { createCrypto } = require('../../src/lib/crypto');

const TEXT = 'Héllo 👋 "quotes"\n'.repeat(20);

describe('encryption', () => {
	it('reads values written by cryptr (existing databases)', () => {
		const old = new Cryptr(SECRET);
		const { decrypt } = createCrypto(SECRET);
		assert.equal(decrypt(old.encrypt(TEXT)), TEXT);
		assert.equal(decrypt(old.encrypt('')), '');
	});

	it('writes values cryptr can read (going back to an older version)', () => {
		const old = new Cryptr(SECRET);
		const { encrypt } = createCrypto(SECRET);
		assert.equal(old.decrypt(encrypt(TEXT)), TEXT);
		assert.equal(old.decrypt(encrypt('')), '');
	});

	it('uses a new IV for every value, and another salt in every thread', () => {
		const a = createCrypto(SECRET);
		const b = createCrypto(SECRET);
		const values = Array.from({ length: 500 }, () => a.encrypt('same'));
		const ivs = new Set(values.map(value => value.slice(128, 160)));
		assert.equal(ivs.size, 500);
		assert.equal(new Set(values).size, 500);
		assert.notEqual(values[0].slice(0, 128), b.encrypt('same').slice(0, 128));
		assert.equal(b.decrypt(values[0]), 'same');
	});

	it('rejects changed values, other keys and text that isn\'t encrypted', () => {
		const {
			decrypt, encrypt,
		} = createCrypto(SECRET);
		const value = encrypt(TEXT);
		const last = value.at(-1) === '0' ? '1' : '0';
		assert.throws(() => decrypt(value.slice(0, -1) + last));
		assert.throws(() => createCrypto(SECRET + 'x').decrypt(value));
		assert.throws(() => decrypt('plain text'), /not encrypted/);
		assert.throws(() => decrypt(null));
		assert.throws(() => encrypt(undefined));
		assert.throws(() => createCrypto(''));
	});

	it('derives a key once for many values', () => {
		const {
			decrypt, encrypt,
		} = createCrypto(SECRET);
		// one derivation takes at least a few milliseconds, so 2,000 values with one each would take over 10 seconds
		const start = performance.now();
		for (let i = 0; i < 1_000; i++) assert.equal(decrypt(encrypt(`message ${i}`)), `message ${i}`);
		assert.ok(performance.now() - start < 5_000);
	});

	it('prepares the keys of old values in parallel', async () => {
		const old = new Cryptr(SECRET);
		const values = Array.from({ length: 4 }, (_, i) => old.encrypt(`old ${i}`));
		const {
			decrypt, prepare,
		} = createCrypto(SECRET);
		await prepare([...values, null, undefined, '', 'plain text', 'z'.repeat(400)]);
		const start = performance.now();
		for (const [i, value] of values.entries()) assert.equal(decrypt(value), `old ${i}`);
		assert.ok(performance.now() - start < 100, 'no keys are derived again');
	});
});
