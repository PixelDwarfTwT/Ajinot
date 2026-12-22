export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return response.status(503).json({ ok: false, error: 'Cron secret is not configured' });
  }

  if (request.headers.authorization !== `Bearer ${cronSecret}`) {
    return response.status(401).json({ ok: false, error: 'Unauthorized' });
  }

  const projectUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!projectUrl || !publishableKey) {
    return response.status(503).json({ ok: false, error: 'Supabase is not configured' });
  }

  try {
    const url = new URL('/rest/v1/experience_items', projectUrl);
    url.search = new URLSearchParams({ select: 'id', limit: '1', published: 'eq.true' }).toString();

    const checks = await Promise.all(
      Array.from({ length: 3 }, () =>
        fetch(url, {
          headers: {
            apikey: publishableKey,
            Authorization: `Bearer ${publishableKey}`,
          },
          cache: 'no-store',
        }),
      ),
    );

    if (checks.some((result) => !result.ok)) {
      return response.status(502).json({ ok: false, error: 'Supabase health query failed' });
    }

    return response.status(200).json({ ok: true, checked: 'supabase-database' });
  } catch {
    return response.status(502).json({ ok: false, error: 'Supabase request failed' });
  }
}
