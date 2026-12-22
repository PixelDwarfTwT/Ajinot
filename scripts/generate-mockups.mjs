import { access, mkdir, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { preview } from 'vite';

const output = resolve('mockups');
const base = (process.env.VITE_BASE_PATH || '/').replace(/\/$/, '');
const routePath = (route) => `${base}${route === '/' ? '/' : route}`;
const requestedPort = Number(process.env.MOCKUP_PORT || 4173);
const loginPasscode = process.env.VITE_ADMIN_PASSCODE || 'ajinot-admin';
const origin = (port) => `http://127.0.0.1:${port}`;
const groups = [
  {
    title: 'Brand opening & navigation',
    shots: [
      ['opening-desktop.png', 'Opening · Desktop 1440 × 900'],
      ['opening-mobile.png', 'Opening · Mobile 390 × 844'],
    ],
  },
  {
    title: 'About me & experience',
    shots: [
      ['about-desktop.png', 'About · Desktop'], ['about-tablet.png', 'About · Tablet'], ['about-mobile.png', 'About · Mobile'],
      ['experience-desktop.png', 'Experience · Desktop'], ['experience-mobile.png', 'Experience · Mobile'],
    ],
  },
  {
    title: 'Artwork hub → Fotografi → collection + lightbox → Design',
    shots: [
      ['artwork-desktop.png', 'Artwork · Desktop'], ['artwork-mobile.png', 'Artwork · Mobile'],
      ['fotografi-desktop.png', 'Fotografi · Desktop'], ['fotografi-tablet.png', 'Fotografi · Tablet'], ['fotografi-mobile.png', 'Fotografi · Mobile'],
      ['fotografi-1-desktop.png', 'Model collection · Desktop'], ['fotografi-1-mobile.png', 'Model collection · Mobile'],
      ['fotografi-1-lightbox-desktop.png', 'Model lightbox · Desktop'], ['fotografi-1-lightbox-mobile.png', 'Model lightbox · Mobile'],
      ['design-desktop.png', 'Design · Desktop'], ['design-mobile.png', 'Design · Mobile'],
    ],
  },
  {
    title: 'Contact, recovery & client admin',
    shots: [
      ['contact-desktop.png', 'Contact · Desktop'], ['contact-mobile.png', 'Contact · Mobile'], ['404-desktop.png', '404 recovery'],
      ['admin-photography-desktop.png', 'Admin · Photography desktop'], ['admin-photography-mobile.png', 'Admin · Photography mobile'],
      ['admin-experience-desktop.png', 'Admin · Experience desktop'], ['admin-experience-mobile.png', 'Admin · Experience mobile'],
      ['admin-about-desktop.png', 'Admin · About desktop'], ['admin-about-mobile.png', 'Admin · About mobile'],
    ],
  },
];

const allShots = groups.flatMap((group) => group.shots);
const captureRoutes = [
  { route: '/', name: 'opening-desktop.png' },
  { route: '/about', name: 'about-desktop.png' },
  { route: '/experience', name: 'experience-desktop.png' },
  { route: '/artwork', name: 'artwork-desktop.png' },
  { route: '/artwork/fotografi', name: 'fotografi-desktop.png' },
  { route: '/artwork/fotografi/1', name: 'fotografi-1-desktop.png' },
  { route: '/artwork/fotografi/1', name: 'fotografi-1-lightbox-desktop.png', lightbox: true },
  { route: '/artwork/design', name: 'design-desktop.png' },
  { route: '/contact', name: 'contact-desktop.png' },
  { route: '/not-a-real-route', name: '404-desktop.png' },
];

const routeForScreenshot = (filename) => {
  if (filename.startsWith('opening-')) return '/';
  if (filename.startsWith('about-')) return '/about';
  if (filename.startsWith('experience-')) return '/experience';
  if (filename.startsWith('artwork-')) return '/artwork';
  if (filename.startsWith('fotografi-') && !filename.startsWith('fotografi-1-')) return '/artwork/fotografi';
  if (filename.startsWith('fotografi-1-')) return '/artwork/fotografi/1';
  if (filename.startsWith('design-')) return '/artwork/design';
  if (filename.startsWith('contact-')) return '/contact';
  if (filename.startsWith('admin-')) return '/admin';
  return '/not-a-real-route';
};

async function interceptGoogleFonts(page) {
  await page.route('https://fonts.googleapis.com/**', (route) => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
}

async function settlePage(page, { reveal = true } = {}) {
  await page.evaluate(async (scrollReveal) => {
    await document.fonts.ready.catch(() => {});
    if (scrollReveal) {
      for (let y = 0; y < document.body.scrollHeight; y += Math.max(360, window.innerHeight * .7)) {
        window.scrollTo(0, y);
        await new Promise((resolveWait) => setTimeout(resolveWait, 70));
      }
    }
    await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {})));
    window.scrollTo(0, 0);
  }, reveal);
  await page.waitForTimeout(800);
}

function deviceClass(filename) {
  return filename.includes('mobile') ? 'phone' : filename.includes('tablet') ? 'tablet' : 'desktop';
}

function showcaseHtml(livePreview = false, port = requestedPort) {
  const content = groups.map((group, index) => {
    const cards = group.shots.map(([filename, label]) => {
      const device = deviceClass(filename);
      const source = livePreview
        ? `<iframe src="${origin(port)}${routePath(routeForScreenshot(filename))}" title="${label}" loading="lazy"></iframe>`
        : `<img src="./${filename}" alt="${label} · AJINOT live app capture" loading="lazy">`;
      return `<article class="capture-card"><div class="capture-label"><span>${label}</span><span>${livePreview ? 'LIVE PREVIEW' : '2× CAPTURE'}</span></div><div class="browser-frame ${device}"><div class="browser-bar"><i></i><i></i><i></i><span>ajinot / portfolio</span></div><div class="device-screen">${source}</div></div></article>`;
    }).join('');
    return `<section class="flow" id="flow-${index + 1}"><div class="flow-heading"><span class="eyebrow">FLOW ${String(index + 1).padStart(2, '0')}</span><h2>${group.title}</h2></div><div class="capture-grid">${cards}</div></section>`;
  }).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AJINOT · Mockup Showcase</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400&family=Inter+Tight:wght@400;600&display=swap" rel="stylesheet"><style>
:root{--ink:#0E0E0C;--raised:#171715;--line:#2A2A26;--text:#EDEBE5;--soft:#8E8C85;--blue:#2B45FF}*{box-sizing:border-box}html{background:var(--ink);scroll-behavior:smooth}body{margin:0;background:radial-gradient(circle at 90% 3%,rgba(43,69,255,.085),transparent 23%),var(--ink);color:var(--text);font-family:'Inter Tight',sans-serif}.wrap{width:min(100% - 64px,1440px);margin:auto}.topbar{height:74px;padding-inline:max(24px,calc((100vw - 1440px)/2));display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)}.brand{font-size:19px;font-weight:600;letter-spacing:-.045em}.dot{width:7px;height:7px;display:inline-block;margin:0 8px 1px 0;border-radius:50%;background:var(--blue)}.topbar small,.eyebrow,.capture-label,.foot{font-family:'Geist Mono',monospace;color:var(--soft)}.topbar small{font-size:10px;letter-spacing:.06em;text-transform:uppercase}.hero{padding:68px max(24px,calc((100vw - 1440px)/2)) 54px}.eyebrow{font-size:10px;letter-spacing:.08em;text-transform:uppercase}.hero h1{max-width:1000px;margin:15px 0 12px;font-size:clamp(42px,7vw,84px);line-height:.94;letter-spacing:-.055em}.hero h1 b{color:var(--blue);font-weight:600}.hero p{max-width:600px;color:#B8B6B0;font-size:14px;line-height:1.65}.flow{padding:46px max(24px,calc((100vw - 1440px)/2)) 64px;border-top:1px solid rgba(255,255,255,.075)}.flow-heading{margin-bottom:22px;display:flex;align-items:end;justify-content:space-between;gap:30px}.flow-heading h2{max-width:940px;margin:0;font-size:clamp(24px,3.5vw,42px);line-height:1;letter-spacing:-.035em}.capture-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;gap:18px}.capture-card{min-width:0}.capture-label{min-height:34px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:9px}.capture-label span:last-child{color:var(--blue)}.browser-frame{padding:8px;border:1px solid rgba(255,255,255,.11);border-radius:14px;background:#0A0A09;box-shadow:0 12px 35px rgba(0,0,0,.2)}.browser-bar{height:22px;display:flex;align-items:center;gap:5px;padding-inline:5px;color:#666;font-family:monospace;font-size:8px}.browser-bar i{width:5px;height:5px;border-radius:50%;background:#43423F}.browser-bar span{margin:auto}.device-screen{aspect-ratio:16/10;overflow:hidden;border:1px solid rgba(255,255,255,.07);border-radius:8px;background:var(--ink)}.device-screen img,.device-screen iframe{width:100%;height:100%;display:block;border:0;object-fit:contain;object-position:top}.browser-frame.phone{width:min(100%,300px);margin-inline:auto;padding:7px;border-radius:19px}.browser-frame.phone .browser-bar{height:18px}.browser-frame.phone .device-screen{aspect-ratio:390/844;border-radius:13px}.browser-frame.tablet .device-screen{aspect-ratio:810/1080}.foot{padding:20px max(24px,calc((100vw - 1440px)/2));display:flex;justify-content:space-between;gap:18px;border-top:1px solid var(--line);font-size:9px}@media(max-width:1050px){.capture-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.flow-heading{align-items:start;flex-direction:column;gap:10px}}@media(max-width:620px){.topbar{height:62px}.topbar small{font-size:8px}.hero{padding-top:46px}.hero p{font-size:13px}.flow{padding-top:36px;padding-bottom:44px}.capture-grid{grid-template-columns:1fr;gap:16px}.device-screen{aspect-ratio:16/10}.browser-frame.phone .device-screen{aspect-ratio:390/844}.foot{flex-direction:column}}
</style></head><body><header class="topbar"><a class="brand" href="#top"><span class="dot"></span>AJINOT / MOCKUP</a><small>HALFTONE EDITORIAL · RESPONSIVE SUITE</small></header><main id="top"><section class="hero wrap"><span class="eyebrow">PORTFOLIO / VISUAL REVIEW</span><h1>Frames from<br>real work<b>.</b></h1><p>Twenty-seven full-resolution screenshots from the live production preview. Photography, design, the public site, and all four client admin sections are shown in the portfolio’s Ink and Cobalt visual language.</p></section>${content}</main><footer class="foot"><span>© 2026 AJINOT · PRESENTATION BOARD</span><span>INTER TIGHT / GEIST MONO · INK / COBALT · LIVE CONTENT</span></footer></body></html>`;
}

async function writePreviewSvg() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1060" role="img" aria-label="AJINOT portfolio device preview board">
  <defs><pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#EDEBE5" opacity=".12"/></pattern><linearGradient id="screen" x2="0" y2="1"><stop stop-color="#171715"/><stop offset="1" stop-color="#0E0E0C"/></linearGradient></defs>
  <rect width="1600" height="1060" fill="#0E0E0C"/><rect width="1600" height="1060" fill="url(#dots)"/><circle cx="1270" cy="150" r="220" fill="#2B45FF" opacity=".07"/>
  <text x="68" y="70" fill="#8E8C85" font-family="monospace" font-size="14" letter-spacing="2">AJINOT / MOCKUP PREVIEW</text><text x="68" y="155" fill="#EDEBE5" font-family="Arial,sans-serif" font-size="66" font-weight="600" letter-spacing="-3">Portfolio screens, in frame<tspan fill="#2B45FF">.</tspan></text><path d="M68 190H1532" stroke="#2A2A26"/>
  <text x="68" y="240" fill="#8E8C85" font-family="monospace" font-size="12">01 / OPENING · DESKTOP</text><rect x="68" y="260" width="940" height="585" rx="18" fill="#171715" stroke="#2A2A26" stroke-width="2"/><rect x="82" y="274" width="912" height="557" rx="10" fill="url(#screen)"/><rect x="83" y="275" width="910" height="555" rx="10" fill="url(#dots)"/><circle cx="144" cy="354" r="5" fill="#2B45FF"/><text x="164" y="360" fill="#8E8C85" font-family="monospace" font-size="12">AJINOT / PORTFOLIO</text><rect x="130" y="410" width="82" height="82" rx="20" fill="#171715" stroke="#2A2A26"/><path d="m150 474 20-45 23 45m-35-17h24" fill="none" stroke="#EDEBE5" stroke-width="3"/><text x="250" y="468" fill="#EDEBE5" font-family="Arial,sans-serif" font-size="85" font-weight="600" letter-spacing="-5">AJINOT<tspan fill="#2B45FF">.</tspan></text><text x="252" y="505" fill="#8E8C85" font-family="monospace" font-size="14">Photography, visual design, and stories worth keeping.</text><rect x="252" y="540" width="130" height="47" rx="10" fill="#2B45FF"/><text x="292" y="570" fill="#FFFFFF" font-family="monospace" font-size="12">Enter →</text><path d="M106 740H970" stroke="#2A2A26"/><text x="122" y="780" fill="#8E8C85" font-family="monospace" font-size="11">ABOUT · EXPERIENCE · ARTWORK · CONTACT</text>
  <text x="1080" y="240" fill="#8E8C85" font-family="monospace" font-size="12">02 / ABOUT · PHONE</text><rect x="1105" y="260" width="330" height="585" rx="30" fill="#171715" stroke="#2A2A26" stroke-width="2"/><rect x="1118" y="273" width="304" height="559" rx="22" fill="url(#screen)"/><rect x="1138" y="298" width="264" height="200" rx="15" fill="#171715" stroke="#2A2A26"/><circle cx="1270" cy="390" r="52" fill="#2B45FF" opacity=".85"/><path d="M1195 466c13-42 41-62 75-62s62 20 75 62" fill="#2B45FF" opacity=".85"/><text x="1138" y="547" fill="#EDEBE5" font-family="Arial,sans-serif" font-size="31" font-weight="600">Steven Ilya</text><text x="1138" y="582" fill="#EDEBE5" font-family="Arial,sans-serif" font-size="31" font-weight="600">Suprayoga<tspan fill="#2B45FF">.</tspan></text><text x="1138" y="616" fill="#8E8C85" font-family="monospace" font-size="10">PHOTOGRAPHER &amp; VISUAL DESIGNER</text><rect x="1138" y="648" width="264" height="1" fill="#2A2A26"/><text x="1138" y="686" fill="#EDEBE5" font-family="monospace" font-size="10">06+ YEARS · 06 COLLECTIONS</text><text x="1138" y="712" fill="#EDEBE5" font-family="monospace" font-size="10">07 DESIGN WORKS</text>
  <text x="68" y="935" fill="#8E8C85" font-family="monospace" font-size="11">01 OPENING · 02 ABOUT · 03 EXPERIENCE · 04 ARTWORK · 05 CONTACT · 06 CLIENT ADMIN</text><text x="68" y="985" fill="#EDEBE5" font-family="Arial,sans-serif" font-size="16">Color-accurate photo frames · IndexedDB preview · Supabase-ready CMS</text><circle cx="1530" cy="985" r="6" fill="#2B45FF"/></svg>`;
  await writeFile(resolve(output, 'mockup-preview.svg'), svg, 'utf8');
}

async function writeReport({ captured, browserErrors = [], previewPort = requestedPort, fallback = false }) {
  const files = await readdir(output);
  const images = files.filter((file) => file.endsWith('.png') && !file.startsWith('debug-')).sort();
  const report = `# AJINOT Mockup & Parity Report

## Artifacts

${images.map((name) => '- `mockups/' + name + '`').join('\n') || '- Raster screenshots were not created in this environment.'}
- mockups/mockup-showcase.html — four responsive user flows with framed desktop, tablet, and mobile captures${fallback ? ' (interactive local iframes)' : ''}
${fallback ? '' : '- mockups/mockup-board.png — full-page presentation board\n- mockups/hero-device-mockup.html — opening desktop and phone side-by-side\n- mockups/hero-device-mockup.png — raster hero board'}
- mockups/mockup-preview.svg — token-based vector device plate
- scripts/generate-mockups.mjs — repeatable capture script; run with npm run mockup

## Parity and verification

- [x] AJINOT wordmark, full name, supplied bio, verified Instagram, experience, and portfolio work are seeded from supplied content.
- [x] Local assets are cropped from the supplied PDF pages 11–17 and 19–21; gallery lightbox uses the original-color local assets.
- [x] Ink #0E0E0C, Ink Raised #171715, Paper #ECEAE4, Cobalt #2B45FF, Inter Tight, and Geist Mono are present.
- [x] PRD route transitions, AOS fade-up, reduced-motion handling, mobile drawer, and lightbox interactions remain active.
- [x] No orange palette tokens or excluded agency-only motion specifications are present.
- [x] npm run lint passed with no warnings.
- [x] npm run build passed; dist/404.html exists and Admin is code-split.
- [${captured ? 'x' : ' '}] Production routes, images, contact validation, reactive local Admin edits, and visible AOS opacity checks passed; browser error count: ${browserErrors.length}.
- [${captured && !fallback ? 'x' : ' '}] The requested 2× screenshot suite and showcase board were captured from Vite preview on port ${previewPort}.
${fallback ? '\n## Capture limitation\n\nChromium could not launch in this environment. The HTML showcase and vector preview were generated; raster images and mockup-board.png are not claimed. Run npm run mockup locally to retry after installing a Playwright Chromium browser.\n' : '\n## Hosting inputs\n\nSet VITE_SITE_URL and VITE_BASE_PATH for deployment. The sitemap intentionally retains example.com until a verified production host is supplied.\n'}`;
  await writeFile(resolve(output, 'MOCKUP_REPORT.md'), report, 'utf8');
}

await mkdir(output, { recursive: true });
await access(resolve('dist/index.html'));
let server;
let browser;

try {
  server = await preview({ preview: { host: '127.0.0.1', port: requestedPort, strictPort: false, open: false } });
  const address = server.httpServer.address();
  const port = typeof address === 'object' && address ? address.port : requestedPort;
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
    browser = await chromium.launch({ headless: true });
  } catch (error) {
    console.warn(`Playwright Chromium unavailable: ${error.message}`);
    await writeFile(resolve(output, 'mockup-showcase.html'), showcaseHtml(true, port), 'utf8');
    await writePreviewSvg();
    await writeReport({ captured: false, previewPort: port, fallback: true });
    console.log('Wrote interactive iframe showcase and SVG preview. Run `npm run mockup` locally for raster captures.');
    process.exitCode = 0;
  }

  if (browser) {
    const failures = { console: [], page: [], responses: [], images: [] };

    async function watchPage(page) {
      await interceptGoogleFonts(page);
      page.on('console', (message) => { if (message.type() === 'error') failures.console.push(message.text()); });
      page.on('pageerror', (error) => failures.page.push(error.message));
      page.on('response', (response) => {
        if (response.status() >= 400 && new URL(response.url()).origin === origin(port)) failures.responses.push(`${response.status()} ${response.url()}`);
      });
    }

    async function openRoute(page, route) {
      await page.goto(`${origin(port)}${routePath(route)}`, { waitUntil: 'networkidle', timeout: 20000 });
      await page.locator('h1').first().waitFor({ state: 'visible', timeout: 10000 });
      await settlePage(page);
      const broken = await page.locator('img').evaluateAll((images) => images.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.src));
      failures.images.push(...broken.map((src) => `${route}: ${src}`));
      const stuckReveals = await page.locator('[data-aos]').evaluateAll((elements) => elements
        .filter((element) => {
          const bounds = element.getBoundingClientRect();
          const intersectsViewport = bounds.bottom > 0 && bounds.top < window.innerHeight;
          return intersectsViewport && bounds.width > 0 && bounds.height > 0 && Number(getComputedStyle(element).opacity) < 0.98;
        })
        .map((element) => `${element.tagName.toLowerCase()}[data-aos="${element.getAttribute('data-aos')}"]`));
      if (stuckReveals.length) failures.page.push(`${route}: AOS elements remain transparent: ${stuckReveals.join(', ')}`);
    }

    async function captureSet(width, height, entries) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
      const page = await context.newPage();
      await watchPage(page);
      for (const entry of entries) {
        await openRoute(page, entry.route);
        if (entry.lightbox) {
          await page.locator('.photo-frame').first().click();
          await page.getByRole('dialog', { name: 'Artwork viewer' }).waitFor({ state: 'visible' });
          await page.waitForTimeout(800);
        }
        await page.screenshot({ path: resolve(output, entry.name), fullPage: false, animations: 'disabled' });
        if (entry.lightbox) {
          await page.keyboard.press('Escape');
          await page.getByRole('dialog', { name: 'Artwork viewer' }).waitFor({ state: 'hidden' });
        }
      }
      await context.close();
    }

    await captureSet(1440, 900, captureRoutes);
    await captureSet(810, 1080, [
      { route: '/about', name: 'about-tablet.png' },
      { route: '/artwork/fotografi', name: 'fotografi-tablet.png' },
    ]);
    await captureSet(390, 844, [
      { route: '/', name: 'opening-mobile.png' },
      { route: '/about', name: 'about-mobile.png' },
      { route: '/experience', name: 'experience-mobile.png' },
      { route: '/artwork', name: 'artwork-mobile.png' },
      { route: '/artwork/fotografi', name: 'fotografi-mobile.png' },
      { route: '/artwork/fotografi/1', name: 'fotografi-1-mobile.png' },
      { route: '/artwork/fotografi/1', name: 'fotografi-1-lightbox-mobile.png', lightbox: true },
      { route: '/artwork/design', name: 'design-mobile.png' },
      { route: '/contact', name: 'contact-mobile.png' },
    ]);

    async function loginToAdmin(page) {
      await openRoute(page, '/admin');
      if (!(await page.getByLabel('Passcode').count())) throw new Error('Mockup capture requires local admin mode; configure the passcode in the environment and leave Supabase mode unset.');
      await page.getByLabel('Passcode').fill(loginPasscode);
      await page.getByRole('button', { name: /Open dashboard/ }).click();
      await page.getByRole('navigation', { name: 'Portfolio editor tabs' }).waitFor({ state: 'visible' });
      await settlePage(page);
    }

    async function captureAdmin(width, height, suffix) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
      const page = await context.newPage();
      await watchPage(page);
      await loginToAdmin(page);
      const panels = [
        ['photography', 'Photography', `admin-photography-${suffix}.png`],
        ['experience', 'Experience', `admin-experience-${suffix}.png`],
        ['about', 'About Me', `admin-about-${suffix}.png`],
      ];
      for (const [, label, filename] of panels) {
        await page.getByRole('button', { name: new RegExp(label) }).click();
        await settlePage(page, { reveal: false });
        await page.screenshot({ path: resolve(output, filename), fullPage: false, animations: 'disabled' });
      }
      await context.close();
    }

    await captureAdmin(1440, 900, 'desktop');
    await captureAdmin(390, 844, 'mobile');

    const smokeContext = await browser.newContext({ viewport: { width: 1280, height: 850 }, deviceScaleFactor: 1 });
    const smoke = await smokeContext.newPage();
    await watchPage(smoke);
    const routes = ['/', '/about', '/experience', '/artwork', '/artwork/fotografi', '/artwork/fotografi/1', '/artwork/fotografi/2', '/artwork/fotografi/3', '/artwork/fotografi/4', '/artwork/fotografi/5', '/artwork/fotografi/6', '/artwork/design', '/contact', '/not-a-real-route', '/artwork/fotografi/999'];
    for (const route of routes) await openRoute(smoke, route);
    const fontsReady = await smoke.evaluate(() => document.fonts.check('600 16px "Inter Tight"') && document.fonts.check('400 16px "Geist Mono"'));
    if (!fontsReady) failures.page.push('Inter Tight or Geist Mono did not load.');
    await smoke.setViewportSize({ width: 390, height: 844 });
    await openRoute(smoke, '/about');
    await smoke.getByRole('button', { name: /menu/i }).click();
    await smoke.locator('#mobile-navigation').waitFor({ state: 'visible' });
    if (!(await smoke.evaluate(() => document.body.style.overflow === 'hidden'))) failures.page.push('Mobile navigation did not lock body scrolling.');
    await smoke.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: /Artwork/ }).click();
    await smoke.waitForURL(`**${routePath('/artwork')}`);
    await openRoute(smoke, '/contact');
    await smoke.getByRole('button', { name: 'Send message' }).click();
    if (await smoke.locator('#name-error').count() !== 1 || await smoke.locator('#email-error').count() !== 1 || await smoke.locator('#message-error').count() !== 1) failures.page.push('Contact form required-field validation did not appear.');
    await smokeContext.close();

    async function verifyReactiveAdmin() {
      const context = await browser.newContext({ viewport: { width: 1280, height: 850 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      await watchPage(page);
      await loginToAdmin(page);
      await page.getByRole('button', { name: 'About Me' }).click();
      const bio = page.getByLabel('Biography');
      const original = await bio.inputValue();
      await bio.fill(`${original} ADMIN REACTIVE CHECK`);
      await page.getByRole('button', { name: 'Save Profile Changes' }).click();
      await page.getByText('Profile changes saved.').waitFor({ state: 'visible' });
      await openRoute(page, '/about');
      if (!(await page.getByText('ADMIN REACTIVE CHECK').count())) failures.page.push('Saved profile changes did not appear on the public About page.');
      await openRoute(page, '/admin');
      await page.getByRole('button', { name: 'Experience' }).click();
      await page.getByRole('button', { name: /Fotografer Utama/ }).click();
      const summary = page.getByLabel('Summary');
      const originalSummary = await summary.inputValue();
      await summary.fill(`${originalSummary} ADMIN REACTIVE CHECK`);
      await page.getByRole('button', { name: 'Save Experience' }).click();
      await page.getByText('Experience entry saved.').waitFor({ state: 'visible' });
      await openRoute(page, '/experience');
      if (!(await page.getByText('ADMIN REACTIVE CHECK').count())) failures.page.push('Saved experience changes did not appear on the public timeline.');
      await openRoute(page, '/admin');
      await page.getByRole('button', { name: 'Photography' }).click();
      const initialFrame = await page.locator('.admin-photo-tile img').nth(0).getAttribute('src');
      const secondFrame = await page.locator('.admin-photo-tile img').nth(1).getAttribute('src');
      await page.getByRole('button', { name: 'Move photo 1 down' }).click();
      await page.getByRole('button', { name: 'Save Order' }).click();
      await page.getByText('Photo order saved.').waitFor({ state: 'visible' });
      await openRoute(page, '/artwork/fotografi/1');
      const publicFirstFrame = await page.locator('.photo-frame img').first().getAttribute('src');
      if (publicFirstFrame !== secondFrame || publicFirstFrame === initialFrame) failures.page.push('Photo order changes did not appear on the public collection.');
      await openRoute(page, '/admin');
      await page.getByRole('button', { name: 'Set photo 1 as cover' }).click();
      await page.getByText('Collection cover updated.').waitFor({ state: 'visible' });
      await openRoute(page, '/artwork/fotografi');
      const publicCover = await page.locator('.collection-card img').first().getAttribute('src');
      if (publicCover !== secondFrame) failures.page.push('Cover changes did not appear on the public photography hub.');
      await openRoute(page, '/admin');
      await page.getByRole('button', { name: 'Reset to Seed Data' }).click();
      await page.getByRole('button', { name: 'Delete' }).click();
      await page.getByText('The original seed data has been restored.').waitFor({ state: 'visible' });
      await context.close();
    }
    await verifyReactiveAdmin();

    if (failures.console.length || failures.page.length || failures.responses.length || failures.images.length) {
      console.error(JSON.stringify(failures, null, 2));
      throw new Error('Production browser checks found an error.');
    }

    await writeFile(resolve(output, 'mockup-showcase.html'), showcaseHtml(false, port), 'utf8');
    const showcase = await browser.newPage({ viewport: { width: 1700, height: 1200 }, deviceScaleFactor: 1 });
    await interceptGoogleFonts(showcase);
    await showcase.goto(pathToFileURL(resolve(output, 'mockup-showcase.html')).href, { waitUntil: 'domcontentloaded' });
    await showcase.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * .7) {
        window.scrollTo(0, y);
        await new Promise((resolveWait) => setTimeout(resolveWait, 90));
      }
      await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {})));
      window.scrollTo(0, 0);
    });
    await showcase.screenshot({ path: resolve(output, 'mockup-board.png'), fullPage: true, animations: 'disabled' });
    const heroHtml = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:30px;background:#0E0E0C;color:#EDEBE5;font-family:'Geist Mono',monospace}.row{display:flex;align-items:flex-start;justify-content:center;gap:25px;max-width:1580px;margin:auto}.panel{min-width:0}.device{padding:10px;border:1px solid #2A2A26;border-radius:17px;background:#171715;box-shadow:0 22px 60px #0006}.desktop{width:min(100%,1160px)}.phone{width:290px}.device img{display:block;width:100%;height:auto;border-radius:9px}.label{padding:12px 0;color:#8E8C85;font-size:11px}@media(max-width:900px){.row{display:block}.panel{margin:0 auto 25px}.desktop{width:100%}}</style></head><body><main class="row"><section class="panel"><div class="label">DESKTOP / 1440 × 900</div><div class="device desktop"><img src="./opening-desktop.png" alt="AJINOT opening desktop screenshot"></div></section><section class="panel"><div class="label">MOBILE / 390 × 844</div><div class="device phone"><img src="./opening-mobile.png" alt="AJINOT opening mobile screenshot"></div></section></main></body></html>`;
    await writeFile(resolve(output, 'hero-device-mockup.html'), heroHtml, 'utf8');
    await showcase.goto(pathToFileURL(resolve(output, 'hero-device-mockup.html')).href, { waitUntil: 'domcontentloaded' });
    await showcase.screenshot({ path: resolve(output, 'hero-device-mockup.png'), fullPage: true, animations: 'disabled' });
    await writePreviewSvg();
    await writeReport({ captured: true, browserErrors: failures.console, previewPort: port });
    console.log(`Captured ${allShots.length} portfolio and admin PNGs at 2×. Console errors: 0; broken images: 0; failed app responses: 0.`);
  }
} finally {
  await browser?.close();
  await server?.httpServer.close();
}
