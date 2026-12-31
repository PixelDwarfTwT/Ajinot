import assert from 'node:assert/strict';
import test from 'node:test';
import { jsonEquivalent } from '../src/services/jsonEquivalent.js';

test('profile comparison ignores object key ordering', () => {
  assert.equal(jsonEquivalent({ name: 'AJINOT', socials: [{ url: 'https://example.com', name: 'Example' }] }, { socials: [{ name: 'Example', url: 'https://example.com' }], name: 'AJINOT' }), true);
});

test('profile comparison still detects changed values and array order', () => {
  assert.equal(jsonEquivalent({ name: 'AJINOT' }, { name: 'Ajinot' }), false);
  assert.equal(jsonEquivalent({ highlights: ['Photo', 'Design'] }, { highlights: ['Design', 'Photo'] }), false);
});

test('profile comparison treats omitted undefined fields like JSON storage does', () => {
  assert.equal(jsonEquivalent({ name: 'AJINOT', cvUrl: undefined }, { name: 'AJINOT' }), true);
});
