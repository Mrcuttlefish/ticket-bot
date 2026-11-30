/**
 * Small, dependency-free helpers for handling untrusted input.
 */

const vm = require('node:vm');

/**
 * Is `path` a same-origin relative path that is safe to redirect to?
 * Rejects protocol-relative URLs (`//evil.com`) and the backslash variant (`/\evil.com`),
 * which browsers normalise to `//evil.com`.
 * @param {unknown} path
 * @returns {boolean}
 */
function isSafeRedirect(path) {
	if (typeof path !== 'string' || path.length === 0 || path.length > 2048) return false;
	if (path[0] !== '/') return false;
	if (path[1] === '/' || path[1] === '\\') return false;
	// no backslashes, whitespace, control characters, or characters that could break out of an HTML attribute
	// eslint-disable-next-line no-control-regex
	if (/[\\\s\x00-\x1f\x7f'"<>`]/.test(path)) return false;
	return true;
}

/**
 * Escape a string so it matches literally inside a RegExp.
 * @param {string} string
 * @returns {string}
 */
const escapeRegExp = string => String(string).replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');

/**
 * Case-insensitive substring match for user-typed search text (e.g. autocomplete).
 * Never compiles user input as a regular expression.
 * @param {string} haystack
 * @param {string} needle
 * @returns {boolean}
 */
const includesIgnoreCase = (haystack, needle) => String(haystack ?? '').toLowerCase().includes(String(needle ?? '').toLowerCase());

/**
 * Escape text for safe inclusion in HTML.
 * @param {unknown} string
 * @returns {string}
 */
const escapeHTML = string => String(string)
	.replace(/&/g, '&amp;')
	.replace(/</g, '&lt;')
	.replace(/>/g, '&gt;')
	.replace(/"/g, '&quot;')
	.replace(/'/g, '&#39;');

/**
 * Check an admin-supplied tag pattern before it is stored or executed.
 * Rejects invalid patterns, back-references and nested quantifiers such as `(a+)+`,
 * the usual cause of catastrophic backtracking.
 * @param {string} pattern
 * @returns {{ ok: true } | { ok: false, reason: string }}
 */
function checkTagRegex(pattern) {
	if (typeof pattern !== 'string') {
		return {
			ok: false,
			reason: 'not a string',
		};
	}
	if (pattern.length > 200) {
		return {
			ok: false,
			reason: 'pattern is longer than 200 characters',
		};
	}
	try {
		new RegExp(pattern, 'mi');
	} catch (error) {
		return {
			ok: false,
			reason: error.message,
		};
	}
	if (/\\[1-9]|\\k</.test(pattern)) {
		return {
			ok: false,
			reason: 'back-references are not allowed',
		};
	}

	// walk the pattern, tracking whether each open group contains a quantifier
	const stack = [{ quantified: false }];
	const isQuantifier = (p, i) => {
		const c = p[i];
		if (c === '*' || c === '+') return true;
		if (c === '{') return /^\{\d+(,\d*)?\}/.test(p.slice(i));
		return false;
	};
	let inClass = false;
	for (let i = 0; i < pattern.length; i++) {
		const c = pattern[i];
		if (c === '\\') {
			i++;
			continue;
		}
		if (inClass) {
			if (c === ']') inClass = false;
			continue;
		}
		if (c === '[') {
			inClass = true;
			continue;
		}
		if (c === '(') {
			stack.push({ quantified: false });
			continue;
		}
		if (c === ')') {
			const group = stack.length > 1 ? stack.pop() : { quantified: false };
			if (isQuantifier(pattern, i + 1)) {
				if (group.quantified) {
					return {
						ok: false,
						reason: 'nested quantifiers (like "(a+)+") can freeze the bot',
					};
				}
				stack[stack.length - 1].quantified = true;
			} else if (group.quantified) {
				stack[stack.length - 1].quantified = true;
			}
			continue;
		}
		if (isQuantifier(pattern, i)) stack[stack.length - 1].quantified = true;
	}
	return { ok: true };
}

/**
 * Compile a stored tag pattern, returning null (instead of throwing) if it is unusable.
 * Patterns stored before validation existed may be invalid or dangerous.
 * @param {string} pattern
 * @returns {{ test: (text: string) => boolean } | null}
 */
function compileTagRegex(pattern) {
	if (!pattern || !checkTagRegex(pattern).ok) return null;
	const regex = new RegExp(pattern, 'mi');
	return { test: text => testWithTimeout(regex, text) };
}

// how long a tag's pattern may run against one message
const REGEX_TIMEOUT = 50;
const regexContext = vm.createContext(Object.create(null));
const regexScript = new vm.Script('regex.test(text)');

/**
 * Test a regular expression with a time limit. checkTagRegex only catches the common slow patterns (nested
 * quantifiers); others, like `(a|a)*$`, can still take minutes on a short message and would freeze the bot for
 * every server. A pattern that runs out of time counts as not matching.
 * @param {RegExp} regex
 * @param {string} text
 * @param {number} [timeout] in ms
 * @returns {boolean}
 */
function testWithTimeout(regex, text, timeout = REGEX_TIMEOUT) {
	regexContext.regex = regex;
	regexContext.text = String(text ?? '');
	try {
		return regexScript.runInContext(regexContext, { timeout }) === true;
	} catch (error) {
		if (error?.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') return false;
		throw error;
	} finally {
		regexContext.regex = null;
		regexContext.text = null;
	}
}

const MAX_WILDCARDS = 5;

/**
 * Check a wildcard trigger: `*` matches anything and everything else is matched literally (ignoring case), against
 * the whole message.
 * @param {string} pattern
 * @returns {{ ok: boolean, reason?: string }}
 */
function checkTagWildcard(pattern) {
	if (typeof pattern !== 'string') {
		return {
			ok: false,
			reason: 'not a string',
		};
	}
	if (pattern.length > 200) {
		return {
			ok: false,
			reason: 'pattern is longer than 200 characters',
		};
	}
	// each * adds a level of backtracking, so they're limited (repeated *s count once)
	if ((pattern.replace(/\*+/g, '*').match(/\*/g) ?? []).length > MAX_WILDCARDS) {
		return {
			ok: false,
			reason: `at most ${MAX_WILDCARDS} * wildcards`,
		};
	}
	return { ok: true };
}

/**
 * Whether `text` matches a wildcard pattern (`*` matches anything, everything else literally, ignoring case and
 * surrounding whitespace). This is a greedy matcher that only backtracks to the last `*`, so it takes at most
 * O(pattern × text) steps; a regular expression with several `.*` could take exponentially longer (ReDoS).
 * @param {string} pattern
 * @param {string} text
 * @returns {boolean}
 */
function matchWildcard(pattern, text) {
	const p = [...pattern.replace(/\*+/g, '*').trim().toLowerCase()];
	const t = [...String(text).trim().toLowerCase()];
	let pi = 0;
	let ti = 0;
	let star = -1;
	let mark = 0;
	while (ti < t.length) {
		if (pi < p.length && p[pi] !== '*' && p[pi] === t[ti]) {
			pi++;
			ti++;
		} else if (pi < p.length && p[pi] === '*') {
			star = pi++;
			mark = ti;
		} else if (star !== -1) {
			pi = star + 1;
			ti = ++mark;
		} else {
			return false;
		}
	}
	while (pi < p.length && p[pi] === '*') pi++;
	return pi === p.length;
}

/**
 * A wildcard trigger as something with `test(text)`, like a RegExp, or null if it's empty or invalid.
 * @param {string} pattern
 * @returns {{ test: (text: string) => boolean } | null}
 */
function compileTagWildcard(pattern) {
	if (!pattern || !checkTagWildcard(pattern).ok) return null;
	return { test: text => matchWildcard(pattern, text) };
}

// How long all of a message's tag patterns may run together, and how long a pattern that ran out of time is skipped
// (if it ran for SLOW_AFTER itself: a fast pattern can run out of time that slower ones before it used up).
const MESSAGE_BUDGET = 50;
const SLOW_AFTER = 20;
const SLOW_FOR = 10 * 60_000;
const MAX_SLOW = 10_000;
/** @type {Map<string, number>} pattern -> skipped until (ms) */
const slowPatterns = new Map();
const clock = () => performance.now();
const matchScript = new vm.Script(`(() => {
	const found = [];
	for (; state.i < regexes.length; state.i++) {
		state.start = clock();
		if (regexes[state.i].test(text)) {
			found.push(state.i);
			if (first) break;
		}
	}
	return found;
})()`);

function isSlow(pattern, now) {
	const until = slowPatterns.get(pattern);
	if (until === undefined) return false;
	if (until > now) return true;
	slowPatterns.delete(pattern);
	return false;
}

/**
 * Which tags' triggers match a message. All of a message's regular expressions run in one go with one time limit
 * (MESSAGE_BUDGET), rather than one limit each, so a server with many slow patterns can't block the bot for every
 * server on each message; a pattern that runs out of time doesn't match and is skipped for a while (SLOW_FOR).
 * Wildcards always take linear time, so they're matched directly. Invalid or unsafe triggers never match.
 * @param {{ regex?: string | null, matchType?: string }[]} tags
 * @param {string} text
 * @param {object} [options]
 * @param {boolean} [options.first] only the first matching tag
 * @param {number} [options.budget] in ms
 * @returns {number[]} the indexes of the matching tags, in order
 */
function matchTagPatterns(tags, text, {
	first = false, budget = MESSAGE_BUDGET,
} = {}) {
	text = String(text ?? '');
	const now = Date.now();
	const found = [];
	const regexes = [];
	const patterns = [];
	const indexes = [];
	for (const [index, tag] of tags.entries()) {
		if (!tag?.regex) continue;
		if (tag.matchType === 'WILDCARD') {
			if (compileTagWildcard(tag.regex)?.test(text)) {
				found.push(index);
				if (first) break; // only regular expressions before it matter
			}
		} else if (!isSlow(tag.regex, now) && checkTagRegex(tag.regex).ok) {
			regexes.push(new RegExp(tag.regex, 'mi'));
			patterns.push(tag.regex);
			indexes.push(index);
		}
	}

	const deadline = performance.now() + budget;
	const state = {
		i: 0,
		start: 0,
	};
	while (state.i < regexes.length) {
		const timeout = Math.floor(deadline - performance.now());
		if (timeout < 1) break;
		Object.assign(regexContext, {
			clock,
			first,
			regexes,
			state,
			text,
		});
		try {
			for (const i of matchScript.runInContext(regexContext, { timeout })) found.push(indexes[i]);
			break;
		} catch (error) {
			if (error?.code !== 'ERR_SCRIPT_EXECUTION_TIMEOUT') throw error;
			if (performance.now() - state.start >= SLOW_AFTER) {
				if (slowPatterns.size >= MAX_SLOW) slowPatterns.clear();
				slowPatterns.set(patterns[state.i], now + SLOW_FOR);
			}
			state.i++; // carry on with the rest, in the time that's left
		} finally {
			for (const key of ['clock', 'first', 'regexes', 'state', 'text']) regexContext[key] = null;
		}
	}
	found.sort((a, b) => a - b);
	return first ? found.slice(0, 1) : found;
}

/**
 * Check a tag's trigger for its match type.
 * @param {string} pattern
 * @param {'REGEX' | 'WILDCARD'} [matchType]
 */
const checkTagPattern = (pattern, matchType = 'REGEX') => (matchType === 'WILDCARD' ? checkTagWildcard(pattern) : checkTagRegex(pattern));

/**
 * Compile a tag's trigger, or null if it has none or it's invalid or unsafe.
 * @param {{ regex?: string | null, matchType?: string }} tag
 * @returns {{ test: (text: string) => boolean } | null}
 */
const compileTagPattern = tag => (tag?.matchType === 'WILDCARD' ? compileTagWildcard(tag.regex) : compileTagRegex(tag?.regex));

module.exports = {
	checkTagPattern,
	checkTagRegex,
	checkTagWildcard,
	compileTagPattern,
	compileTagRegex,
	compileTagWildcard,
	matchTagPatterns,
	matchWildcard,
	testWithTimeout,
	escapeHTML,
	escapeRegExp,
	includesIgnoreCase,
	isSafeRedirect,
};
