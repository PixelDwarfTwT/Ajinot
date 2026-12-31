import assert from 'node:assert/strict';
import test from 'node:test';
import keepalive from '../api/keepalive.js';

test('keepalive sends the Supabase publishable key in apikey only', async () => {
  const env = {
    CRON_SECRET: process.env.CRON_SECRET,
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  };
  const originalFetch = globalThis.fetch;
  let sentHeaders;
  Object.assign(process.env, {
    CRON_SECRET: 'cron-test-secret',
    VITE_SUPABASE_URL: 'https://project.supabase.co',
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
  });
  globalThis.fetch = async (_url, options) => {
    sentHeaders = options.headers;
    return { ok: true };
  };
  const response = {
    statusCode: 0,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    setHeader() {},
  };

  try {
    await keepalive({ method: 'GET', headers: { authorization: 'Bearer cron-test-secret' } }, response);
    assert.equal(response.statusCode, 200);
    assert.equal(sentHeaders.apikey, 'sb_publishable_test');
    assert.equal(sentHeaders.Authorization, undefined);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
