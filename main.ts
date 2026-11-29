// news-image-20261128 — entry program (Node 22, standard library only).
//
// The front page is drawn by render.mjs in this same directory: it renders
// "THE WORLD TODAY" for Saturday 28 November 2026 straight into a PNG with
// a hand-rolled raster, a 5x7 bitmap font, flat drawn scenes for each story
// and a hand-built PNG encoder. This file is only the launcher: it runs that
// renderer with the output directory the harness hands it
// (MAKEFUN_OUTPUT_DIR, or /output inside the grader), then reports the file
// it produced. No network, no clock, no randomness — the same bytes come out
// of every run.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { spawnSync } from 'node:child_process';
import { chmodSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const run = spawnSync(
  process.execPath,
  [join(here, 'render.mjs'), outDir],
  { stdio: 'inherit' },
);
if (run.status !== 0) {
  console.error(`render.mjs failed with exit code ${run.status}`);
  process.exit(run.status ?? 1);
}

const produced = join(outDir, 'entry.png');
chmodSync(produced, 0o644);
const size = statSync(produced).size;
console.log(`entry ready: ${produced} (${size} bytes)`);
