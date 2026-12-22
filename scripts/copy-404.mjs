import { copyFile, mkdir, writeFile } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
await copyFile('dist/index.html', 'dist/404.html');

const siteOrigin = (process.env.VITE_SITE_URL || 'https://example.com').replace(/\/$/, '');
const basePath = (process.env.VITE_BASE_PATH || '/').replace(/\/$/, '');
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
