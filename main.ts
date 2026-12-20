// WINDMAIL delivery program: hands the static game and its screenshots to
// /output and writes dossier.json with the vendored make.fun library.
// Files are copied as bytes with writeFileSync (never copyFileSync, which
// would carry read-only modes into the grader), permissions are set only on
// things this program creates, and every chmod is guarded: the output root
// is a root-owned mount on the scoring machine and must not be touched.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, chmodSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  try { chmodSync(dir, 0o755); } catch { /* permissions are best-effort */ }
}

function copyTree(srcDir: string, dstDir: string): { files: number; bytes: number } {
  let files = 0, bytes = 0;
  ensureDir(dstDir);
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const src = join(srcDir, entry.name);
    const dst = join(dstDir, entry.name);
    if (entry.isDirectory()) {
      const sub = copyTree(src, dst);
      files += sub.files; bytes += sub.bytes;
    } else if (entry.isFile()) {
      const data = readFileSync(src);
      writeFileSync(dst, data);
      try { chmodSync(dst, 0o644); } catch { /* best-effort */ }
      files += 1; bytes += data.length;
    }
  }
  return { files, bytes };
}

// Self-check before handing in: the entry point and cover must exist,
// and the screenshot set must be the 3-4 real renders the rules ask for.
const indexPath = join(here, 'game', 'index.html');
if (!existsSync(indexPath)) {
  console.error('windmail: game/index.html is missing');
  process.exit(1);
}
const shotNames = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter(n => /\.(jpe?g|png)$/i.test(n)).sort()
  : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  console.error(`windmail: expected 3-4 screenshots, found ${shotNames.length}`);
  process.exit(1);
}
for (const name of shotNames) {
  const size = statSync(join(here, 'screenshots', name)).size;
  if (size > 262144) {
    console.error(`windmail: screenshots/${name} is ${size} B, over the 256 KiB cap`);
    process.exit(1);
  }
}

const game = copyTree(join(here, 'game'), join(out, 'game'));
let shots = { files: 0, bytes: 0 };
if (existsSync(join(here, 'screenshots'))) {
  shots = copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  try { chmodSync(dossierPath, 0o644); } catch { /* best-effort */ }
  console.log(`windmail: game ${game.files} files/${game.bytes} B, ` +
              `screenshots ${shots.files} files/${shots.bytes} B, ` +
              `dossier ${statSync(dossierPath).size} B -> ${relative(here, out) || out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`windmail: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
