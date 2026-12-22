import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';

const root = resolve('src/assets/portfolio');
const photoPages = [
  { page: 11, name: 'model', collection: 1, count: 9 },
  { page: 12, name: 'model', collection: 1, count: 9 },
  { page: 13, name: 'cosplay', collection: 2, count: 9 },
  { page: 14, name: 'produk', collection: 3, count: 9 },
  { page: 15, name: 'wedding', collection: 4, count: 9 },
  { page: 16, name: 'event', collection: 5, count: 9 },
  { page: 17, name: 'kendaraan', collection: 6, count: 8 },
];

const topRow = [130, 646, 1163, 1680].map((x) => ({ x, y: 227, width: 494, height: 330 }));
const lowerRow = [130, 543, 956, 1371, 1784].map((x) => ({ x, y: 582, width: 390, height: 585 }));
const photoFrames = [...topRow, ...lowerRow];
const posterFrames = {
  19: [
    { x: 130, y: 260, width: 657, height: 822 },
    { x: 823, y: 260, width: 658, height: 822 },
    { x: 1516, y: 260, width: 658, height: 822 },
  ],
  20: [
    { x: 130, y: 130, width: 583, height: 1037 },
    { x: 768, y: 252, width: 1406, height: 793 },
  ],
  21: [
    { x: 130, y: 130, width: 583, height: 1037 },
    { x: 752, y: 268, width: 798, height: 307 },
    { x: 752, y: 669, width: 798, height: 333 },
    { x: 1592, y: 130, width: 582, height: 1037 },
  ],
};

async function saveCrop(page, frame, filename, { quality = 0.94 } = {}) {
  const source = await loadImage(resolve('tmp/pdfs', `ajinot-page-${page}.png`));
  const inset = 2;
  const width = frame.width - inset * 2;
  const height = frame.height - inset * 2;
  const canvas = createCanvas(width, height);
  canvas.getContext('2d').drawImage(source, frame.x + inset, frame.y + inset, width, height, 0, 0, width, height);
  const path = resolve(root, filename);
  await mkdir(path.slice(0, path.lastIndexOf('/')), { recursive: true });
  await writeFile(path, canvas.toBuffer('image/jpeg', quality));
}

const manifest = [];
for (const { page, name, collection, count } of photoPages) {
  for (const [index, frame] of photoFrames.slice(0, count).entries()) {
    const filename = `fotografi/${name}/p${page}-${String(index + 1).padStart(2, '0')}.jpg`;
    await saveCrop(page, frame, filename);
    manifest.push({ kind: 'photo', page, collection, index: index + 1, path: filename });
  }
}

const designEntries = [
  { page: 19, title: 'Nissan Skyline R34', category: 'Automotive Poster', index: 0 },
  { page: 19, title: 'Toyota Corolla Levin / Sprinter Trueno AE86', category: 'Automotive Poster', index: 1 },
  { page: 19, title: 'BMW M3 GTR E46', category: 'Automotive Poster', index: 2 },
  { page: 20, title: 'G.I.F.T. — Grace In Faith Together 2026', category: 'Event & Branding', index: 0 },
  { page: 20, title: 'DEVEMORA — Putra-Putri SMKN 3 Balikpapan', category: 'Event & Branding', index: 1 },
  { page: 21, title: 'Hari Kesaktian Pancasila — 1 Okt 2025', category: 'Social Media', index: 0 },
  { page: 21, title: 'Hari Kesehatan Mental — 10 Okt 2025', category: 'Social Media', index: 3 },
];

for (const [order, item] of designEntries.entries()) {
  const filename = `desain/${String(order + 1).padStart(2, '0')}-${item.page}-${item.index + 1}.jpg`;
  await saveCrop(item.page, posterFrames[item.page][item.index], filename, { quality: 0.96 });
  manifest.push({ kind: 'design', ...item, path: filename });
}

await writeFile(resolve(root, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`Extracted ${manifest.length} assets from PDF pages 11–17 and 19–21.`);
