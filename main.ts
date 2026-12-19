import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir: string = path.dirname(fileURLToPath(import.meta.url));
const outDir: string =
  process.env.MAKEFUN_OUTPUT_DIR ?? path.join(dir, 'output');

const entry: string = String.raw`// main.mjs: one read, one pass, one write.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const input = process.argv[2] ?? '/input/' + readdirSync('/input')[0];
const name = input.split('/').pop();
const output = process.argv[3] ??
  '/output/' + (name.endsWith('.in') ? name.slice(0, -3) : name) + '.out';
const lines = readFileSync(input, 'utf8').split('\n'); // whole lines
if (lines.at(-1) === '') lines.pop(); // drop trailing empty line
const noCR = s => s.charCodeAt(s.length - 1) === 13 ? s.slice(0, -1) : s;
const seen = new Set(); // O(1) lookup; first wins, order kept
const out = [noCR(lines[0] ?? '')]; // header once, not in Set
for (let i = 1; i < lines.length; i++) {
  const line = noCR(lines[i]);
  if (!seen.has(line)) { seen.add(line); out.push(line); }
}
writeFileSync(output, out.join('\n') + '\n');
`;

mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, 'entry.txt'), entry);
