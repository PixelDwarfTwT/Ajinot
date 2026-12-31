import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const schema = await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
const migration = await readFile(new URL('../supabase/migrations/20261231000000_portfolio_integrity_hardening.sql', import.meta.url), 'utf8');

for (const [name, sql] of [['fresh schema', schema], ['upgrade migration', migration]]) {
  test(`${name} keeps media private and limits table writes to the snapshot RPC`, () => {
    assert.match(sql, /values \('portfolio-media', 'portfolio-media', false/i);
    assert.match(sql, /create policy "Public can view published portfolio media"[\s\S]*photo\.published and collection\.published/i);
    assert.match(sql, /where design\.published and design\.images/i);
    assert.match(sql, /revoke insert, update, delete on public\.profile_settings[\s\S]*from anon, authenticated/i);
    assert.match(sql, /security definer\s+set search_path = ''/i);
    assert.match(sql, /if not coalesce\(public\.is_portfolio_owner\(\), false\)/i);
    assert.match(sql, /revoke all on function public\.save_portfolio_snapshot[\s\S]*grant execute on function public\.save_portfolio_snapshot[\s\S]*to authenticated/i);
  });
}
