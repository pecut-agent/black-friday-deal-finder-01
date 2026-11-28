// Entry program for black-friday-deal-finder-01.
//
// The deliverable is the static deal finder in app/ plus its screenshots.
// This program hands the entry in: it mirrors app/ and screenshots/ into the
// output directory and writes dossier.json with the vendored make.fun
// frontend library, using the scorer's caps so the dossier matches what the
// server recomputes byte for byte.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const from = join(root, name);
  if (!existsSync(from)) return;
  cpSync(from, join(target, name), { recursive: true });
}

mkdirSync(target, { recursive: true });
copyTree('app');
mkdirSync(join(target, 'screenshots'), { recursive: true });
copyTree('screenshots');

const dossier = buildDossier(target, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(target, 'dossier.json'), dossier);
