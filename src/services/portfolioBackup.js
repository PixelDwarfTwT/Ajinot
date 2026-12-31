import { safeHttpsUrl } from './safeUrls.js';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasId(value) {
  return (typeof value === 'string' && value.trim()) || (typeof value === 'number' && Number.isFinite(value));
}

function assertText(value, label) {
  if (value !== undefined && value !== null && typeof value !== 'string' && typeof value !== 'number') {
    throw new Error(`This backup has an invalid ${label}.`);
  }
}

function assertPublished(value, label) {
  if (value !== undefined && typeof value !== 'boolean') throw new Error(`This backup has an invalid ${label} visibility setting.`);
}

function assertStringArray(value, label) {
  if (value !== undefined && (!Array.isArray(value) || value.some((item) => typeof item !== 'string'))) {
    throw new Error(`This backup has an invalid ${label} list.`);
  }
}

export function validatePortfolioBackup(input) {
  const portfolio = input?.portfolio ?? input;
  if (!isRecord(portfolio) || !isRecord(portfolio.about)) {
    throw new Error('This file does not contain a valid AJINOT portfolio backup.');
  }
  for (const key of ['experience', 'photographyCollections', 'designItems']) {
    if (!Array.isArray(portfolio[key])) throw new Error(`This backup has an invalid ${key} list.`);
  }

  if (portfolio.about.avatar !== undefined && typeof portfolio.about.avatar !== 'string') {
    throw new Error('This backup has an invalid profile avatar.');
  }
  for (const field of ['brand', 'name', 'shortName', 'role', 'tagline', 'bio', 'quote', 'yearsActive']) assertText(portfolio.about[field], `profile ${field}`);
  if (portfolio.about.cvUrl !== undefined && typeof portfolio.about.cvUrl !== 'string') {
    throw new Error('This backup has an invalid CV URL.');
  }
  if (portfolio.about.cvUrl?.trim() && !safeHttpsUrl(portfolio.about.cvUrl)) {
    throw new Error('This backup has an unsafe CV URL. Use HTTPS links only.');
  }
  if (portfolio.about.socials !== undefined) {
    if (!Array.isArray(portfolio.about.socials) || portfolio.about.socials.some((social) => !isRecord(social) || typeof social.url !== 'string')) {
      throw new Error('This backup has an invalid social links list.');
    }
    if (portfolio.about.socials.some((social) => social.url.trim() && !safeHttpsUrl(social.url))) {
      throw new Error('This backup has an unsafe social URL. Use HTTPS links only.');
    }
    for (const social of portfolio.about.socials) {
      for (const field of ['name', 'handle', 'label']) assertText(social[field], `social link ${field}`);
    }
  }
  assertStringArray(portfolio.about.highlights, 'profile highlights');

  for (const item of portfolio.experience) {
    if (!isRecord(item) || !hasId(item.id) || typeof item.title !== 'string' || typeof item.organization !== 'string' || typeof item.category !== 'string') {
      throw new Error('This backup has an invalid experience entry.');
    }
    for (const field of ['startDate', 'endDate', 'summary']) assertText(item[field], `experience ${field}`);
    assertPublished(item.published, 'experience');
    assertStringArray(item.details, 'experience details');
    assertStringArray(item.tools, 'experience tools');
  }

  for (const collection of portfolio.photographyCollections) {
    if (!isRecord(collection) || !hasId(collection.id) || typeof collection.title !== 'string' || !Array.isArray(collection.photos)) {
      throw new Error('This backup has an invalid photography collection or photos list.');
    }
    for (const field of ['index', 'subtitle', 'description', 'date', 'location', 'coverImage']) assertText(collection[field], `photography collection ${field}`);
    assertPublished(collection.published, 'photography collection');
    if (collection.photos.some((photo) => !isRecord(photo) || !hasId(photo.id) || typeof photo.src !== 'string')) {
      throw new Error('This backup has an invalid photo in a photography collection.');
    }
    for (const photo of collection.photos) {
      for (const field of ['alt', 'caption', 'camera', 'lens', 'settings']) assertText(photo[field], `photo ${field}`);
      assertPublished(photo.published, 'photo');
    }
  }

  for (const item of portfolio.designItems) {
    if (!isRecord(item) || !hasId(item.id) || typeof item.title !== 'string') {
      throw new Error('This backup has an invalid design work entry.');
    }
    for (const field of ['category', 'year', 'description', 'coverImage']) assertText(item[field], `design work ${field}`);
    assertPublished(item.published, 'design work');
    if (item.images !== undefined && (!Array.isArray(item.images) || item.images.some((image) => typeof image !== 'string'))) {
      throw new Error('This backup has an invalid design images list.');
    }
    assertStringArray(item.tools, 'design tools');
  }

  return portfolio;
}
