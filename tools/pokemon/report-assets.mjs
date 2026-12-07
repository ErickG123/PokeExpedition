import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

function dirStats(dir) {
  let bytes = 0;
  let files = 0;
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      const sub = dirStats(full);
      bytes += sub.bytes;
      files += sub.files;
    } else {
      bytes += st.size;
      files++;
    }
  }
  return { bytes, files };
}

const root = process.cwd();
const coverage = JSON.parse(
  readFileSync(resolve(root, 'public/assets/pokemon/manifests/coverage-report.json'), 'utf8'),
);
const spriteStats = dirStats(resolve(root, 'public/assets/pokemon'));
const dataStats = dirStats(resolve(root, 'public/game-data'));

console.log(
  `Coverage: ${coverage.imported}/${coverage.requested} species | Sprite files: ${spriteStats.files} (${(spriteStats.bytes / (1024 * 1024)).toFixed(2)} MB) | Game data files: ${dataStats.files} (${(dataStats.bytes / 1024).toFixed(1)} KB)`,
);
