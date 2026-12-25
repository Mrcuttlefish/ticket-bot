const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	readDashboardRoles, sameDashboardRoles,
} = require('../../src/lib/dashboard-permissions');
const {
	sanitize, schemas,
} = require('../../src/lib/validation');

const A = '111111111111111111';
const B = '222222222222222222';
const role = (id, ...permissions) => ({
	id,
	permissions,
});

test('roles from before permissions keep access to every setting', () => {
	assert.deepEqual(
		readDashboardRoles([A]),
		[role(A, 'general', 'categories', 'panels', 'tags', 'history')],
	);
});

test('anything that isn\'t recognised gives no access', () => {
	for (const stored of [null, undefined, 'x', {}, [null], [{}], [{ id: A }], [role(A)], [role(A, 'admin')], [role(1, 'tags')]]) {
		assert.deepEqual(readDashboardRoles(stored), [], JSON.stringify(stored));
	}
	assert.deepEqual(readDashboardRoles([role(A, 'tags', 'admin')]), [role(A, 'tags')]);
});

test('repeated roles are combined, and roles can be filtered', () => {
	assert.deepEqual(readDashboardRoles([role(A, 'tags'), role(A, 'general')]), [role(A, 'general', 'tags')]);
	assert.deepEqual(readDashboardRoles([A, role(B, 'tags')], id => id === B), [role(B, 'tags')]);
});

test('comparing ignores order', () => {
	assert.ok(sameDashboardRoles([role(A, 'tags', 'panels'), role(B, 'tags')], [role(B, 'tags'), role(A, 'panels', 'tags')]));
	assert.ok(!sameDashboardRoles([role(A, 'tags')], [role(A, 'tags', 'panels')]));
	assert.ok(!sameDashboardRoles([role(A, 'tags')], [role(B, 'tags')]));
});

test('validation: known permissions only, at least one, and up to 25 roles', () => {
	const check = dashboardRoles => sanitize({ dashboardRoles }, schemas.guildSettings).dashboardRoles;
	assert.deepEqual(check([]), []);
	assert.deepEqual(check([A, role(B, 'tags')]), [role(A, 'general', 'categories', 'panels', 'tags', 'history'), role(B, 'tags')]);
	for (const bad of ['x', [1], [null], ['x'], [{ id: A }], [role(A)], [role(A, 'admin')], [role(A, 'tags', 1)], [role('x', 'tags')]]) {
		assert.throws(() => check(bad), /Invalid value for "dashboardRoles/, JSON.stringify(bad));
	}
	const many = Array.from({ length: 26 }, (_, i) => role(String(BigInt(A) + BigInt(i)), 'tags'));
	assert.throws(() => check(many), /at most 25 roles/);
	assert.equal(check(many.slice(1)).length, 25);
});
