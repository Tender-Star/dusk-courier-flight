// Dusk Courier v2 hand-in (Node 22, no dependencies).
// Stages the static game and its screenshots into the output folder,
// then asks the vendored make.fun library to summarise them as
// dossier.json for the judges.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(root, 'game'), join(outputDir, 'game'), { recursive: true });

const shotsFrom = join(root, 'screenshots');
const shotsTo = join(outputDir, 'screenshots');
mkdirSync(shotsTo, { recursive: true });
if (existsSync(shotsFrom)) cpSync(shotsFrom, shotsTo, { recursive: true });

const summary = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), summary);
console.log(`dossier.json ready (${summary.length} bytes)`);
