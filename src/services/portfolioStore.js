import { seedPortfolio } from '../data/seed.js';

const DATABASE_NAME = 'ajinot-portfolio';
const DATABASE_VERSION = 1;
const STORE_NAME = 'portfolio';
const RECORD_KEY = 'live';
const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
const envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const hasSupabaseConfig = Boolean(envUrl && envKey);
let client;
let clientPromise;
let memorySnapshot;

export async function getSupabaseClient() {
  if (!hasSupabaseConfig) return null;
  if (!client) {
    clientPromise ||= import('@supabase/supabase-js').then(({ createClient }) => createClient(envUrl, envKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }));
    client = await clientPromise;
  }
  return client;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      resolve(null);
      return;
    }
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open IndexedDB.'));
  });
}

export async function readLocalPortfolio() {
  const database = await openDatabase();
  if (!database) return memorySnapshot ? clone(memorySnapshot) : null;
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(RECORD_KEY);
    request.onsuccess = () => resolve(request.result?.value || null);
    request.onerror = () => reject(request.error || new Error('Could not read the local portfolio.'));
    database.close();
  });
}

export async function writeLocalPortfolio(value) {
  const snapshot = clone(value);
  const database = await openDatabase();
  if (!database) {
    memorySnapshot = snapshot;
    return;
  }
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put({ id: RECORD_KEY, value: snapshot });
    transaction.oncomplete = () => { database.close(); resolve(); };
    transaction.onerror = () => { database.close(); reject(transaction.error || new Error('Could not save the local portfolio.')); };
    transaction.onabort = () => { database.close(); reject(transaction.error || new Error('The local portfolio save was cancelled.')); };
  });
}

function mapExperience(row) {
  return {
    id: row.id,
    title: row.title,
    organization: row.organization,
    category: row.category,
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    summary: row.summary || '',
    details: row.highlights || [],
    tools: row.tools || [],
    published: row.published,
  };
}

function mapCollection(row, photos) {
  const orderedPhotos = photos.filter((photo) => photo.collection_id === row.id).sort((a, b) => a.sort_order - b.sort_order).map((photo) => ({
    id: photo.id,
    src: photo.src,
    alt: photo.alt || '',
    caption: photo.caption || '',
    camera: photo.camera || '',
    lens: photo.lens || '',
    settings: photo.settings || '',
    published: photo.published,
  }));
  return {
    id: row.id,
    index: row.collection_index || String(row.sort_order + 1).padStart(2, '0'),
    title: row.title,
    subtitle: row.subtitle || '',
    description: row.description || '',
    date: row.date || '',
    location: row.location || '',
    published: row.published,
    coverImage: orderedPhotos.find((photo) => photo.id === row.cover_photo_id)?.src || orderedPhotos[0]?.src || '',
    photos: orderedPhotos,
  };
}

function mapDesign(row) {
  const images = row.images || [];
  return {
    id: row.id,
    title: row.title,
    category: row.category || '',
    year: row.year || '',
    description: row.description || '',
    tools: row.tools || [],
    images,
    coverImage: images[0] || '',
    published: row.published,
  };
}

export function mergeRemotePortfolio(remote, fallback = seedPortfolio) {
  const fallbackCollections = fallback.photographyCollections || [];
  const remoteCollections = remote.photographyCollections?.length ? remote.photographyCollections : fallbackCollections;
  const photographyCollections = remoteCollections.map((collection, index) => {
    const seedCollection = fallbackCollections.find((item) => String(item.id) === String(collection.id))
      || fallbackCollections.find((item) => item.index === collection.index)
      || fallbackCollections[index];
    const photos = (collection.photos || []).filter((photo) => typeof photo.src === 'string' && photo.src.trim());
    const resolvedPhotos = photos.length ? photos : (seedCollection?.photos || []);
    const coverImage = collection.coverImage || resolvedPhotos.find((photo) => photo.id === collection.coverPhotoId)?.src || resolvedPhotos[0]?.src || '';
    return { ...collection, photos: resolvedPhotos, coverImage };
  });

  const fallbackDesignItems = fallback.designItems || [];
  const remoteDesignItems = remote.designItems?.length ? remote.designItems : fallbackDesignItems;
  const designItems = remoteDesignItems.map((item, index) => {
    const seedItem = fallbackDesignItems.find((seed) => seed.id === item.id) || fallbackDesignItems[index];
    const images = (item.images || []).filter((image) => typeof image === 'string' && image.trim());
    const resolvedImages = images.length ? images : (seedItem?.images || (seedItem?.coverImage ? [seedItem.coverImage] : []));
    return { ...item, images: resolvedImages, coverImage: item.coverImage || resolvedImages[0] || '' };
  });

  return {
    about: remote.about || fallback.about,
    experience: remote.experience?.length ? remote.experience : (fallback.experience || []),
    photographyCollections,
    designItems,
  };
}

export async function loadSupabasePortfolio(supabase) {
  const [profileResult, experienceResult, collectionsResult, photosResult, designResult] = await Promise.all([
    supabase.from('profile_settings').select('profile').eq('id', 'owner').maybeSingle(),
    supabase.from('experience_items').select('*').order('sort_order'),
    supabase.from('photography_collections').select('*').order('sort_order'),
    supabase.from('photography_photos').select('*').order('sort_order'),
    supabase.from('design_works').select('*').order('sort_order'),
  ]);
  const errors = [profileResult, experienceResult, collectionsResult, photosResult, designResult].map((result) => result.error).filter(Boolean);
  if (errors.length) throw errors[0];
  const photos = photosResult.data || [];
  const remote = {
    about: profileResult.data?.profile || seedPortfolio.about,
    experience: (experienceResult.data || []).map(mapExperience),
    photographyCollections: (collectionsResult.data || []).map((row) => mapCollection(row, photos)),
    designItems: (designResult.data || []).map(mapDesign),
  };
  const hasRemoteData = remote.experience.length || remote.photographyCollections.length || remote.designItems.length || profileResult.data;
  return hasRemoteData ? mergeRemotePortfolio(remote) : clone(seedPortfolio);
}

async function removeMissingRows(supabase, table, nextRows) {
  const existing = await supabase.from(table).select('id');
  if (existing.error) throw existing.error;
  const wanted = new Set(nextRows.map((row) => row.id));
  const missing = (existing.data || []).map((row) => row.id).filter((id) => !wanted.has(id));
  if (!missing.length) return;
  const result = await supabase.from(table).delete().in('id', missing);
  if (result.error) throw result.error;
}

export async function saveSupabasePortfolio(supabase, portfolio) {
  const photos = portfolio.photographyCollections.flatMap((collection, collectionIndex) => collection.photos.map((photo, photoIndex) => ({
    id: String(photo.id),
    collection_id: String(collection.id),
    src: photo.src,
    alt: photo.alt || '',
    caption: photo.caption || '',
    camera: photo.camera || '',
    lens: photo.lens || '',
    settings: photo.settings || '',
    published: photo.published !== false,
    sort_order: photoIndex,
    collection_sort_order: collectionIndex,
  })));
  const collections = portfolio.photographyCollections.map((collection, index) => ({
    id: String(collection.id),
    collection_index: collection.index || String(index + 1).padStart(2, '0'),
    title: collection.title,
    subtitle: collection.subtitle || '',
    description: collection.description || '',
    date: collection.date || '',
    location: collection.location || '',
    published: collection.published !== false,
    cover_photo_id: collection.photos.find((photo) => photo.src === collection.coverImage)?.id || collection.photos[0]?.id || null,
    sort_order: index,
  }));
  const experienceRows = portfolio.experience.map((item, index) => ({
    id: String(item.id),
    title: item.title,
    organization: item.organization,
    category: item.category,
    start_date: item.startDate || '',
    end_date: item.endDate || '',
    summary: item.summary || '',
    highlights: item.details || [],
    tools: item.tools || [],
    published: item.published !== false,
    sort_order: index,
  }));
  const designRows = portfolio.designItems.map((item, index) => ({
    id: String(item.id),
    title: item.title,
    category: item.category || '',
    year: item.year || '',
    description: item.description || '',
    tools: item.tools || [],
    images: item.images?.length ? item.images : item.coverImage ? [item.coverImage] : [],
    published: item.published !== false,
    sort_order: index,
  }));
  const profileWrite = await supabase.from('profile_settings').upsert({ id: 'owner', profile: portfolio.about, updated_at: new Date().toISOString() });
  if (profileWrite.error) throw profileWrite.error;
  const experienceWrite = await supabase.from('experience_items').upsert(experienceRows);
  if (experienceWrite.error) throw experienceWrite.error;
  const collectionWrite = await supabase.from('photography_collections').upsert(collections);
  if (collectionWrite.error) throw collectionWrite.error;
  const photoWrite = await supabase.from('photography_photos').upsert(photos);
  if (photoWrite.error) throw photoWrite.error;
  const designWrite = await supabase.from('design_works').upsert(designRows);
  if (designWrite.error) throw designWrite.error;
  await removeMissingRows(supabase, 'experience_items', experienceRows);
  await removeMissingRows(supabase, 'photography_photos', photos);
  await removeMissingRows(supabase, 'photography_collections', collections);
  await removeMissingRows(supabase, 'design_works', designRows);
}

export async function uploadPortfolioMedia(supabase, file, folder = 'media') {
  const compressed = await compressImageFile(file);
  const extension = compressed.type === 'image/webp' ? 'webp' : 'jpg';
  const filename = `${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const upload = await supabase.storage.from('portfolio-media').upload(filename, compressed, { upsert: false, contentType: compressed.type });
  if (upload.error) throw upload.error;
  const { data } = supabase.storage.from('portfolio-media').getPublicUrl(filename);
  return data.publicUrl;
}

export async function compressImageFile(file, maxEdge = 2000) {
  if (!file.type.startsWith('image/') || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP image.');
  }
  if (!globalThis.createImageBitmap) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d', { alpha: false }).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Image compression failed.')), 'image/webp', 0.88));
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, { type: 'image/webp', lastModified: Date.now() });
}

export function seedSnapshot() {
  return clone(seedPortfolio);
}
