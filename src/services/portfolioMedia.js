const MEDIA_PREFIX = 'storage://portfolio-media/';

function decodeObjectPath(value) {
  let path;
  try {
    path = value.split('/').map((part) => decodeURIComponent(part)).join('/');
  } catch {
    return '';
  }
  const parts = path.split('/');
  if (!path || parts.some((part) => !part || part === '.' || part === '..' || /[\\\0]/.test(part))) return '';
  return path;
}

export function portfolioMediaPath(value) {
  if (typeof value !== 'string') return '';
  if (value.startsWith(MEDIA_PREFIX)) return decodeObjectPath(value.slice(MEDIA_PREFIX.length));
  try {
    const pathname = new URL(value).pathname;
    const match = pathname.match(/\/storage\/v1\/object\/(?:public|sign)\/portfolio-media\/(.+)$/);
    return match ? decodeObjectPath(match[1]) : '';
  } catch {
    return '';
  }
}

export function normalizePortfolioMediaRef(value) {
  const path = portfolioMediaPath(value);
  return path ? `${MEDIA_PREFIX}${path}` : value;
}

export function normalizePortfolioMediaRefs(portfolio) {
  return {
    ...portfolio,
    about: { ...portfolio.about, avatar: normalizePortfolioMediaRef(portfolio.about?.avatar) },
    photographyCollections: (portfolio.photographyCollections || []).map((collection) => ({
      ...collection,
      coverImage: normalizePortfolioMediaRef(collection.coverImage),
      photos: (collection.photos || []).map((photo) => ({ ...photo, src: normalizePortfolioMediaRef(photo.src) })),
    })),
    designItems: (portfolio.designItems || []).map((item) => ({
      ...item,
      images: (item.images || []).map(normalizePortfolioMediaRef),
      coverImage: normalizePortfolioMediaRef(item.coverImage),
    })),
  };
}

export async function resolvePortfolioMediaUrls(supabase, portfolio, expiresIn = 60 * 60 * 24) {
  const paths = new Set();
  const collect = (value) => {
    const path = portfolioMediaPath(value);
    if (path) paths.add(path);
  };
  collect(portfolio.about?.avatar);
  for (const collection of portfolio.photographyCollections || []) {
    for (const photo of collection.photos || []) collect(photo.src);
  }
  for (const item of portfolio.designItems || []) {
    for (const image of item.images || []) collect(image);
    collect(item.coverImage);
  }
  if (!paths.size) return portfolio;

  const result = await supabase.storage.from('portfolio-media').createSignedUrls([...paths], expiresIn);
  if (result.error) throw result.error;
  const signedByPath = new Map((result.data || []).map((item) => [item.path, item.signedUrl || '']));
  const resolve = (value) => {
    const path = portfolioMediaPath(value);
    return path ? (signedByPath.get(path) || '') : value;
  };
  return {
    ...portfolio,
    about: { ...portfolio.about, avatar: resolve(portfolio.about?.avatar) },
    photographyCollections: (portfolio.photographyCollections || []).map((collection) => ({
      ...collection,
      coverImage: resolve(collection.coverImage),
      photos: (collection.photos || []).map((photo) => ({ ...photo, src: resolve(photo.src) })),
    })),
    designItems: (portfolio.designItems || []).map((item) => ({
      ...item,
      images: (item.images || []).map(resolve),
      coverImage: resolve(item.coverImage),
    })),
  };
}
