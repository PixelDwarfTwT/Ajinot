import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createCanvas, DOMMatrix, ImageData, Path2D } from '@napi-rs/canvas';

globalThis.DOMMatrix ||= DOMMatrix;
globalThis.ImageData ||= ImageData;
globalThis.Path2D ||= Path2D;

const pdfPath = 'C:/Users/USER/Downloads/Ajinot Portfolio_compressed.pdf';
const output = resolve('tmp/pdfs');
await mkdir(output, { recursive: true });
const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
const data = new Uint8Array(await readFile(pdfPath));
const document = await getDocument({ data, disableWorker: true, useSystemFonts: true }).promise;
const targetPages = [11, 12, 13, 14, 15, 16, 17, 19, 20, 21];
const textLines = [`Page count: ${document.numPages}`];
for (const pageNumber of targetPages) {
  if (pageNumber > document.numPages) continue;
  const page = await document.getPage(pageNumber);
  const content = await page.getTextContent();
  textLines.push(`\n--- PAGE ${pageNumber} ---\n${content.items.map((item) => item.str).join(' ')}`);
  const viewport = page.getViewport({ scale: 1.6 });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  const context = canvas.getContext('2d');
  await page.render({ canvasContext: context, viewport, canvas, intent: 'display' }).promise;
  await writeFile(resolve(output, `ajinot-page-${pageNumber}.png`), canvas.toBuffer('image/png'));
  console.log(`Rendered PDF page ${pageNumber}: ${Math.ceil(viewport.width)} × ${Math.ceil(viewport.height)}`);
}
await writeFile(resolve(output, 'ajinot-pages-text.txt'), textLines.join('\n'), 'utf8');
console.log(`PDF pages: ${document.numPages}`);
