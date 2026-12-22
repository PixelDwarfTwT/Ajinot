import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

const sourceData = (async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const [about, photography, experience, design] = await Promise.all([
      vite.ssrLoadModule('/src/data/about.js'),
      vite.ssrLoadModule('/src/data/photography.js'),
      vite.ssrLoadModule('/src/data/experience.js'),
      vite.ssrLoadModule('/src/data/design.js'),
    ]);
    return { about: about.about, photographyCollections: photography.photographyCollections, experience: experience.experience, designItems: design.designItems };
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
