import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { loadEnv } from 'vite';

await mkdir('dist', { recursive: true });
await copyFile('dist/index.html', 'dist/404.html');

const fileEnv = loadEnv('production', process.cwd(), '');
const configuredSiteUrl = process.env.VITE_SITE_URL || fileEnv.VITE_SITE_URL || '';
const configuredBasePath = process.env.VITE_BASE_PATH || fileEnv.VITE_BASE_PATH || '/';
const validOrigin = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !['example.com', 'www.example.com'].includes(url.hostname) ? url.origin : '';
  } catch {
    return '';
  }
};
const siteOrigin = validOrigin(configuredSiteUrl) || validOrigin(`https://${process.env.VERCEL_URL || ''}`);
const basePath = configuredBasePath.replace(/\/$/, '');
if (!siteOrigin) {
  await Promise.all([rm('dist/sitemap.xml', { force: true }), rm('dist/robots.txt', { force: true })]);
  console.warn('Skipped sitemap and robots generation because VITE_SITE_URL and VERCEL_URL are not configured.');
  process.exit(0);
}
const routes = [
  '/', '/about', '/experience', '/artwork', '/artwork/fotografi',
  '/artwork/fotografi/1', '/artwork/fotografi/2', '/artwork/fotografi/3',
  '/artwork/fotografi/4', '/artwork/fotografi/5', '/artwork/fotografi/6',
  '/artwork/design', '/contact',
];
const sitemapEntries = routes.map((route) => {
  const deployedPath = `${basePath}${route === '/' ? '/' : route}`;
  return `  <url><loc>${siteOrigin}${deployedPath}</loc></url>`;
}).join('\n');
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`, 'utf8');
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteOrigin}${basePath}/sitemap.xml\n`, 'utf8');
console.log('Created dist/404.html, dist/sitemap.xml, and dist/robots.txt.');
