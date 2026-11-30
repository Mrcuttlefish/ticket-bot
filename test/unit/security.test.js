const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	checkTagRegex,
	compileTagRegex,
	escapeHTML,
	includesIgnoreCase,
	isSafeRedirect,
	matchTagPatterns,
} = require('../../src/lib/security');

test('isSafeRedirect accepts same-origin paths', () => {
	for (const path of ['/', '/settings', '/settings/123/categories/4?x=1#y']) {
		assert.equal(isSafeRedirect(path), true, path);
	}
});

test('isSafeRedirect rejects open redirects and attribute breakouts', () => {
	for (const path of [
		'//evil.com',
		'/\\evil.com',
		'/\\/evil.com',
		'/a\\b',
		'https://evil.com',
		'evil.com',
		'',
		'/ x',
		'/\tx',
		'/x\'onload=alert(1)',
		'/x"><script>',
		undefined,
		null,
		['/'],
	]) {
		assert.equal(isSafeRedirect(path), false, String(path));
	}
});

test('includesIgnoreCase never treats input as a pattern', () => {
	assert.equal(includesIgnoreCase('Support #12', 'support'), true);
	assert.equal(includesIgnoreCase('abc', '(a+)+$'), false);
	assert.equal(includesIgnoreCase('abc', '['), false); // would throw as a RegExp
	assert.equal(includesIgnoreCase('a.c', '.'), true);
	assert.equal(includesIgnoreCase(undefined, 'x'), false);
});

test('escapeHTML escapes markup', () => {
	assert.equal(escapeHTML('<img src=x onerror="a">&\''), '&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;');
});

test('checkTagRegex accepts ordinary patterns', () => {
	for (const pattern of ['^how do i', 'refund|money back', '\\bapply\\b', 'colou?r', 'a{2,3}', '(foo|bar)+', '[a-z]+ (?:ticket)']) {
		assert.deepEqual(checkTagRegex(pattern), { ok: true }, pattern);
	}
});

test('checkTagRegex rejects invalid and catastrophic patterns', () => {
	for (const pattern of ['(a+)+$', '(a*)*b', '((ab)+)+', '(a+){2,}', '(x+x+)+y', '(\\w+\\s?)*$', '(', '(a)\\1', 'a'.repeat(201)]) {
		assert.equal(checkTagRegex(pattern).ok, false, pattern);
	}
});

test('compileTagRegex skips unsafe stored patterns instead of throwing', () => {
	assert.equal(compileTagRegex('(a+)+$'), null);
	assert.equal(compileTagRegex('['), null);
	assert.equal(compileTagRegex(null), null);
	assert.equal(compileTagRegex('^HELLO').test('hello there'), true);
});

// `(a|a)*$` passes checkTagRegex (no nested quantifiers) but takes seconds on this text
const SLOW_TEXT = 'a'.repeat(32) + '!';

test('matchTagPatterns returns the matching tags in order', () => {
	const tags = [
		{ regex: 'refund' },
		{ regex: null },
		{
			matchType: 'WILDCARD',
			regex: 'how do i *',
		},
		{ regex: '(a+)+' }, // unsafe, never matches
		{ regex: '[' }, // invalid, never matches
		{ regex: 'nothing here' },
		{ regex: 'REFUND\\b' },
	];
	const text = 'How do I get a refund?';
	assert.deepEqual(matchTagPatterns(tags, text), [0, 2, 6]);
	assert.deepEqual(matchTagPatterns(tags, text, { first: true }), [0]);
	// without the first tag, the wildcard comes first
	assert.deepEqual(matchTagPatterns(tags.slice(1), text, { first: true }), [1]);
	assert.deepEqual(matchTagPatterns(tags, ''), []);
	assert.deepEqual(matchTagPatterns([], text), []);
});

test('matchTagPatterns gives all of a message\'s regular expressions one time limit', () => {
	// with a limit for each pattern instead, these would block the bot for 10 seconds on every message
	const tags = Array.from({ length: 200 }, (_, i) => ({ regex: `(a|a)*$|budget-${i}` }));
	const started = performance.now();
	assert.deepEqual(matchTagPatterns(tags, SLOW_TEXT, { budget: 50 }), []);
	const took = performance.now() - started;
	assert.ok(took < 1_000, `took ${Math.round(took)} ms`);
});

test('matchTagPatterns skips a pattern that ran out of time on later messages', () => {
	const slow = { regex: '(a|a)*$|later' };
	let started = performance.now();
	assert.deepEqual(matchTagPatterns([slow], SLOW_TEXT, { budget: 200 }), []);
	assert.ok(performance.now() - started >= 150, 'the pattern ran until the time was up');
	// (the tags after a slow pattern get whatever time it leaves, which may be none)
	started = performance.now();
	assert.deepEqual(matchTagPatterns([slow, { regex: 'a!' }], SLOW_TEXT, { budget: 200 }), [1]);
	assert.ok(performance.now() - started < 100, 'the slow pattern was skipped');
});

test('matchTagPatterns still matches wildcards when regular expressions run out of time', () => {
	const tags = [
		{ regex: '(a|a)*$|wildcards' },
		{
			matchType: 'WILDCARD',
			regex: 'a*!',
		},
	];
	assert.deepEqual(matchTagPatterns(tags, SLOW_TEXT, { budget: 50 }), [1]);
});
