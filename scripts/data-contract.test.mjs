import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

const sourceData = (async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const [about, photography, experience, design, portfolioStore] = await Promise.all([
      vite.ssrLoadModule('/src/data/about.js'),
      vite.ssrLoadModule('/src/data/photography.js'),
      vite.ssrLoadModule('/src/data/experience.js'),
      vite.ssrLoadModule('/src/data/design.js'),
      vite.ssrLoadModule('/src/services/portfolioStore.js'),
    ]);
    return { about: about.about, photographyCollections: photography.photographyCollections, experience: experience.experience, designItems: design.designItems, mergeRemotePortfolio: portfolioStore.mergeRemotePortfolio, saveSupabasePortfolio: portfolioStore.saveSupabasePortfolio };
  } finally {
    await vite.close();
  }
})();

test('AJINOT photography seed has six ordered collections with extracted frames', async () => {
  const { photographyCollections } = await sourceData;
  assert.equal(photographyCollections.length, 6);
  assert.deepEqual(photographyCollections.map(({ id }) => id), ['1', '2', '3', '4', '5', '6']);
  assert.deepEqual(photographyCollections.map(({ index }) => index), ['01', '02', '03', '04', '05', '06']);
  assert.ok(photographyCollections.every(({ coverImage, photos }) => coverImage && photos.length));
});

test('profile, experience, and design seeds match the AJINOT handoff', async () => {
  const { about, experience, designItems } = await sourceData;
  assert.equal(about.brand, 'AJINOT');
  assert.equal(about.name, 'Steven Ilya Suprayoga');
  assert.equal(about.cvUrl, '');
  assert.ok(about.socials.some(({ url }) => url === 'https://instagram.com/ajinot_'));
  assert.ok(experience.length > 0);
  assert.deepEqual(new Set(experience.map(({ category }) => category)), new Set(['Photography', 'Design', 'Organization', 'Education']));
  assert.equal(designItems.length, 7);
});

test('incomplete Supabase media keeps bundled photography and design images visible', async () => {
  const { photographyCollections, designItems, mergeRemotePortfolio } = await sourceData;
  const remote = {
    about: { brand: 'AJINOT Remote' },
    experience: [],
    photographyCollections: photographyCollections.map(({ id, index, title }) => ({ id, index, title, photos: [], coverImage: '' })),
    designItems: [],
  };

  const portfolio = mergeRemotePortfolio(remote);

  assert.equal(portfolio.about.brand, 'AJINOT Remote');
  assert.ok(portfolio.photographyCollections.every(({ coverImage, photos }) => coverImage && photos.length));
  assert.ok(portfolio.designItems.length > 0);
  assert.ok(portfolio.designItems.every(({ coverImage }) => coverImage));
  assert.ok(designItems.every(({ coverImage }) => coverImage));
});

test('an initialized remote portfolio preserves intentionally empty collections and media', async () => {
  const { mergeRemotePortfolio } = await sourceData;
  const portfolio = mergeRemotePortfolio({
    about: { brand: 'AJINOT Remote' },
    experience: [],
    photographyCollections: [{ id: 'empty-collection', title: 'Removed media', photos: [], coverImage: '' }],
    designItems: [{ id: 'empty-design', title: 'Removed images', images: [], coverImage: '' }],
  }, undefined, true);

  assert.deepEqual(portfolio.experience, []);
  assert.deepEqual(portfolio.photographyCollections[0].photos, []);
  assert.equal(portfolio.photographyCollections[0].coverImage, '');
  assert.deepEqual(portfolio.designItems[0].images, []);
  assert.equal(portfolio.designItems[0].coverImage, '');
});

test('portfolio save normalizes media and sends a revision-checked snapshot RPC', async () => {
  const { saveSupabasePortfolio } = await sourceData;
  const writes = [];
  const supabase = {
    async rpc(name, payload) {
      writes.push({ name, payload });
      return { data: '2026-12-31T00:00:00.000Z', error: null };
    },
  };

  await saveSupabasePortfolio(supabase, {
    about: {},
    experience: [],
    photographyCollections: [{
      id: 'collection-1',
      index: '01',
      title: 'Test collection',
      photos: [{ id: 'photo-1', src: 'https://project.supabase.co/storage/v1/object/public/portfolio-media/photos/photo.webp' }],
    }],
    designItems: [],
    _revision: '2026-12-30T00:00:00.000Z',
  });

  assert.equal(writes[0].name, 'save_portfolio_snapshot');
  assert.equal(writes[0].payload.p_expected_updated_at, '2026-12-30T00:00:00.000Z');
  assert.deepEqual(writes[0].payload.p_photos.map(({ id, collection_id }) => ({ id, collection_id })), [
    { id: 'photo-1', collection_id: 'collection-1' },
  ]);
  assert.equal(writes[0].payload.p_photos[0].src, 'storage://portfolio-media/photos/photo.webp');
});
