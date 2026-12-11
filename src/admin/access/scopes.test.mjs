import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server, scopes;
const scope = (id, name, category, extra = {}) => ({
  id,
  name,
  label: name,
  description: '',
  category,
  includes: [],
  sensitive: false,
  ...extra,
});
const catalog = [
  scope('1', 'member:read', 'Members'),
  scope('2', 'member:edit', 'Members'),
  scope('3', 'member:manage', 'Members', {
    includes: ['member:read', 'member:edit'],
  }),
  scope('4', 'counselling:read', 'Pastoral care', {
    sensitive: true,
    label: 'View counselling requests',
  }),
  scope('5', 'legacy:thing', 'Other'),
];

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  scopes = await server.ssrLoadModule('/src/admin/access/scopes.ts');
});

after(async () => {
  await server?.close();
});

test('scopes group by category in API order', () => {
  assert.deepEqual(
    scopes
      .groupScopes(catalog)
      .map((group) => [group.category, group.scopes.map((item) => item.id)]),
    [
      ['Members', ['1', '2', '3']],
      ['Pastoral care', ['4']],
      ['Other', ['5']],
    ],
  );
});

test('included scopes count as selected and are not saved twice', () => {
  const selected = new Set(['1', '3', '5']);
  assert.deepEqual(
    [...scopes.includedBy(catalog, selected).keys()],
    ['member:read', 'member:edit'],
  );
  assert.deepEqual([...scopes.effectiveScopeIds(catalog, selected)].sort(), ['1', '2', '3', '5']);
  assert.deepEqual(scopes.scopeIdsToSave(catalog, selected), ['3', '5']);
  assert.deepEqual(scopes.scopeIdsToSave(catalog, new Set(['1', 'unknown'])), ['1', 'unknown']);
});

test('filter matches label, description, name and category', () => {
  assert.equal(scopes.matchesScope(catalog[3], 'counselling'), true);
  assert.equal(scopes.matchesScope(catalog[3], 'pastoral'), true);
  assert.equal(scopes.matchesScope(catalog[3], 'members'), false);
  assert.equal(scopes.matchesScope(catalog[3], '  '), true);
});
