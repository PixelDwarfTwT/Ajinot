import assert from 'node:assert/strict';
import test from 'node:test';
import { jsonEquivalent } from '../src/services/jsonEquivalent.js';
import { saveSupabaseProfile } from '../src/services/supabaseProfileStore.js';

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

test('saving a profile only writes the profile settings row', async () => {
  const writes = [];
  const profile = { name: 'AJINOT', quote: 'Saved profile' };
  const supabase = {
    from(table) {
      return {
        async upsert(row) {
          writes.push({ table, row });
          return { error: null };
        },
      };
    },
  };

  await saveSupabaseProfile(supabase, profile);

  assert.equal(writes.length, 1);
  assert.equal(writes[0].table, 'profile_settings');
  assert.deepEqual(writes[0].row.profile, profile);
});
