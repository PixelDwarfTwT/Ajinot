import assert from 'node:assert/strict';
import test from 'node:test';
import { safeHttpsUrl } from '../src/services/safeUrls.js';
import { validatePortfolioBackup } from '../src/services/portfolioBackup.js';
import { normalizePortfolioMediaRef, normalizePortfolioMediaRefs, resolvePortfolioMediaUrls } from '../src/services/portfolioMedia.js';

test('portfolio links allow HTTPS only and reject executable or relative URLs', () => {
  assert.equal(safeHttpsUrl('https://example.com/cv.pdf'), 'https://example.com/cv.pdf');
  assert.equal(safeHttpsUrl('javascript:alert(1)'), '');
  assert.equal(safeHttpsUrl('data:text/html,unsafe'), '');
  assert.equal(safeHttpsUrl('/cv.pdf'), '');
});

test('backup validation rejects malformed nested media before persistence', () => {
  const backup = {
    about: { name: 'AJINOT' },
    experience: [],
    photographyCollections: [{ id: 'collection-1', photos: 'not-an-array' }],
    designItems: [],
  };

  assert.throws(() => validatePortfolioBackup(backup), /photos/i);
});

test('backup validation rejects unsafe profile URLs', () => {
  const backup = {
    about: { name: 'AJINOT', cvUrl: 'javascript:alert(1)' },
    experience: [],
    photographyCollections: [],
    designItems: [],
  };

  assert.throws(() => validatePortfolioBackup(backup), /unsafe CV URL/i);
});

test('backup validation rejects object values that would crash React rendering', () => {
  const backup = {
    about: { name: 'AJINOT' },
    experience: [{ id: 'role-1', title: 'Role', organization: 'Studio', category: 'Design', summary: { unsafe: true } }],
    photographyCollections: [],
    designItems: [],
  };

  assert.throws(() => validatePortfolioBackup(backup), /experience summary/i);
});

test('portfolio media references normalize public and signed storage URLs', () => {
  assert.equal(
    normalizePortfolioMediaRef('https://project.supabase.co/storage/v1/object/public/portfolio-media/design/poster.webp'),
    'storage://portfolio-media/design/poster.webp',
  );
  assert.equal(
    normalizePortfolioMediaRef('https://project.supabase.co/storage/v1/object/sign/portfolio-media/photos/frame.webp?token=secret'),
    'storage://portfolio-media/photos/frame.webp',
  );
  assert.equal(normalizePortfolioMediaRef('/images/local.webp'), '/images/local.webp');
});

test('portfolio media resolution signs stored object paths in one batch', async () => {
  const requested = [];
  const supabase = {
    storage: {
      from(bucket) {
        assert.equal(bucket, 'portfolio-media');
        return {
          async createSignedUrls(paths) {
            requested.push(...paths);
            return { data: paths.map((path) => ({ path, signedUrl: `https://signed.example/${path}` })), error: null };
          },
        };
      },
    },
  };
  const portfolio = {
    about: { avatar: 'storage://portfolio-media/avatar/profile.webp' },
    experience: [],
    photographyCollections: [{ photos: [{ src: 'storage://portfolio-media/photos/frame.webp' }] }],
    designItems: [{ images: ['storage://portfolio-media/design/poster.webp'] }],
  };

  const resolved = await resolvePortfolioMediaUrls(supabase, portfolio);

  assert.equal(new Set(requested).size, 3);
  assert.equal(resolved.about.avatar, 'https://signed.example/avatar/profile.webp');
  assert.equal(resolved.photographyCollections[0].photos[0].src, 'https://signed.example/photos/frame.webp');
  assert.equal(resolved.designItems[0].images[0], 'https://signed.example/design/poster.webp');
});

test('backup snapshots store stable private object references instead of expiring signed URLs', () => {
  const snapshot = normalizePortfolioMediaRefs({
    about: { avatar: 'https://signed.example/storage/v1/object/sign/portfolio-media/avatar/profile.webp?token=temporary' },
    photographyCollections: [{ photos: [{ src: 'https://signed.example/storage/v1/object/sign/portfolio-media/photos/frame.webp?token=temporary' }] }],
    designItems: [{ images: ['https://signed.example/storage/v1/object/sign/portfolio-media/design/poster.webp?token=temporary'] }],
  });

  assert.equal(snapshot.about.avatar, 'storage://portfolio-media/avatar/profile.webp');
  assert.equal(snapshot.photographyCollections[0].photos[0].src, 'storage://portfolio-media/photos/frame.webp');
  assert.equal(snapshot.designItems[0].images[0], 'storage://portfolio-media/design/poster.webp');
});
