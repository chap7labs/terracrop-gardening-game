// TERRACROP entry program (Node 22, standard library only).
// Copies game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (or /output) and writes deterministic dossier.json.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

export const ENTRY_TITLE =
  'TERRACROP — Sunlit Terraced Botanical Estate: 8 Crops, Pollinator Bees, Soil Rotation, Glasshouse Conservatory & 4-Season Almanac';
export const ENTRY_VERSION = '4.0.0';

export const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

export function packageEntry(repoRoot: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  const dossierBytes = buildDossier(outDir, DOSSIER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
}

try {
  packageEntry(REPO_ROOT, OUTPUT_DIR);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: buildDossier refused entry (${err.limit ?? 'rule'}): ${err.message}`);
  process.exitCode = 1;
}
