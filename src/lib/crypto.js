/**
 * Encryption of archived messages, topics, answers and so on, in the format of the `cryptr` package (v6), which
 * was used before and can still read everything written here:
 * hex(salt [64 bytes] + iv [16] + auth tag [16] + ciphertext), AES-256-GCM, with a key derived from ENCRYPTION_KEY
 * and the salt.
 *
 * Deriving a key takes about 50 ms of CPU time (100,000 rounds of PBKDF2). `cryptr` does that for every value, so
 * archiving one message took three derivations and reading a 1,000 message transcript took a minute. Here a derived
 * key is used for many values: each thread encrypts with one random salt for a while, and remembers the keys of the
 * salts it has seen. Every value still has its own random IV, which is what AES-GCM needs to be safe with a shared key.
 */

const {
	createCipheriv, createDecipheriv, pbkdf2, pbkdf2Sync, randomBytes,
} = require('node:crypto');
const { availableParallelism } = require('node:os');
const { promisify } = require('node:util');

const derive = promisify(pbkdf2);

const ALGORITHM = 'aes-256-gcm';
const ITERATIONS = 100_000;
const SALT_LENGTH = 64;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const TAG_POSITION = SALT_LENGTH + IV_LENGTH;
const ENCRYPTED_POSITION = TAG_POSITION + TAG_LENGTH;

// use a new salt after this many values (random IVs are safe for far more: NIST's limit is 2^32 per key)
const MAX_VALUES_PER_SALT = 100_000;
// values written by older versions each have their own salt, so the number of remembered keys has to be limited
const MAX_KEYS = 5_000;
// how many keys prepare() derives at once. Node has 4 threads for this (and for files and DNS), so leave one free.
const PARALLEL_KEYS = Math.max(1, Math.min(3, (parseInt(process.env.CPU_LIMIT) || availableParallelism()) - 1));

/**
 * @param {string} secret
 * @returns {{ decrypt: (value: string) => string, encrypt: (value: string) => string, prepare: (values: string[]) => Promise<void> }}
 */
function createCrypto(secret) {
	if (!secret || typeof secret !== 'string') throw new Error('ENCRYPTION_KEY must be a non-empty string');

	/** @type {Map<string, Buffer>} salt -> key, the least recently used first */
	const keys = new Map();
	let current = null;

	function remember(id, key) {
		keys.delete(id); // so it's added again at the end, as the most recently used
		keys.set(id, key);
		if (keys.size > MAX_KEYS) keys.delete(keys.keys().next().value);
		return key;
	}

	function getKey(salt) {
		const id = salt.toString('latin1');
		return remember(id, keys.get(id) ?? pbkdf2Sync(secret, salt, ITERATIONS, 32, 'sha512'));
	}

	return {
		decrypt(value) {
			if (value === null || value === undefined) throw new Error('value must not be null or undefined');
			const data = Buffer.from(String(value), 'hex');
			// not encrypted (or cut short): don't spend time deriving a key for it
			if (data.length < ENCRYPTED_POSITION) throw new Error('value is not encrypted');
			const key = getKey(data.subarray(0, SALT_LENGTH));
			const decipher = createDecipheriv(ALGORITHM, key, data.subarray(SALT_LENGTH, TAG_POSITION), { authTagLength: TAG_LENGTH });
			decipher.setAuthTag(data.subarray(TAG_POSITION, ENCRYPTED_POSITION));
			return Buffer.concat([decipher.update(data.subarray(ENCRYPTED_POSITION)), decipher.final()]).toString('utf8');
		},
		encrypt(value) {
			if (value === null || value === undefined) throw new Error('value must not be null or undefined');
			if (!current || current.uses >= MAX_VALUES_PER_SALT) {
				const salt = randomBytes(SALT_LENGTH);
				current = {
					key: getKey(salt),
					salt,
					uses: 0,
				};
			}
			current.uses++;
			const iv = randomBytes(IV_LENGTH);
			const cipher = createCipheriv(ALGORITHM, current.key, iv, { authTagLength: TAG_LENGTH });
			const encrypted = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
			return Buffer.concat([current.salt, iv, cipher.getAuthTag(), encrypted]).toString('hex');
		},
		/**
		 * Derive the keys for many values in parallel, before decrypting them one by one. This is for values from
		 * older versions, which each need their own key.
		 * @param {(string | null | undefined)[]} values
		 */
		async prepare(values) {
			const salts = new Map();
			for (const value of values) {
				if (typeof value !== 'string' || value.length < ENCRYPTED_POSITION * 2) continue;
				const salt = Buffer.from(value.slice(0, SALT_LENGTH * 2), 'hex');
				const id = salt.toString('latin1');
				if (salt.length === SALT_LENGTH && !keys.has(id)) salts.set(id, salt);
				if (salts.size === MAX_KEYS) break;
			}
			const queue = salts.entries();
			await Promise.all(Array.from({ length: PARALLEL_KEYS }, async () => {
				for (const [id, salt] of queue) remember(id, await derive(secret, salt, ITERATIONS, 32, 'sha512'));
			}));
		},
	};
}

let decrypt, encrypt, prepare;

if (process.env.DISABLE_ENCRYPTION === 'true') {
	encrypt = data => data;
	decrypt = data => data;
	prepare = async () => {};
} else {
	({
		decrypt, encrypt, prepare,
	} = createCrypto(process.env.ENCRYPTION_KEY));
}

module.exports = {
	createCrypto,
	decrypt,
	encrypt,
	prepare,
};
