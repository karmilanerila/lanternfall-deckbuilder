// Lanternfall hand-in program: copies game/ and screenshots/ into the output
// directory and writes dossier.json with the kit's buildDossier library.
import { cpSync, mkdirSync, writeFileSync, chmodSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTreeIntoOutput(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in repository`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

function writeDossierFile(): void {
  const bytes = buildDossier(outputDir, DOSSIER_CAPS);
  const target = join(outputDir, 'dossier.json');
  writeFileSync(target, bytes);
  chmodSync(target, 0o644);
}

mkdirSync(outputDir, { recursive: true });
copyTreeIntoOutput('game');
copyTreeIntoOutput('screenshots');
// Dossier is built from the copied tree, exactly as the gate rebuilds it.
writeDossierFile();
console.log('lanternfall: game, screenshots and dossier.json written to', outputDir);
