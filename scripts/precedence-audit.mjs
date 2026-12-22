import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const roots = ['src', 'public', 'index.html', 'tailwind.config.js'];
const files = [];
async function collect(path) {
  if (path === 'index.html' || path === 'tailwind.config.js') {
    files.push(path);
    return;
  }
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const candidate = join(path, entry.name);
    if (entry.isDirectory()) await collect(candidate);
    else if (['.css', '.js', '.jsx', '.svg', '.html'].includes(extname(entry.name))) files.push(candidate);
  }
}
for (const root of roots) await collect(root);

const forbidden = [
  ['excluded orange and warm palette tokens', /#(?:f97316|fdba74|c2410c|fb923c)\b/i],
  ['excluded design document motion', /ScrollFill|3\.2s|1\.6s|0\.9s|marquee|photo[- ]drift|ticker/i],
  ['stale Komigore brand reference', /komigore/i],
];
const violations = [];
for (const path of files) {
  const source = await readFile(path, 'utf8');
  for (const [rule, pattern] of forbidden) {
    if (pattern.test(source)) violations.push(`${path}: ${rule}`);
  }
}
if (violations.length) {
  console.error(`Precedence audit failed:\n${violations.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Precedence audit passed across ${files.length} implementation files.`);
}
