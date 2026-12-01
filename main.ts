// Emberbrook Allotments — make.fun entry hand-in script (Node 22+, stdlib only).
// Exports static game/ and screenshots/ into MAKEFUN_OUTPUT_DIR || '/output' with mode 0644,
// without using process.cwd() or failing on root-owned output mounts, then writes dossier.json.

import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Best-effort chmod: succeeds on files we own, safely ignores EPERM on root-owned mounts. */
function tryChmod(targetPath: string, mode: number): void {
  try {
    chmodSync(targetPath, mode);
  } catch {
    // Root-owned /output (mode 0777) rejects chmod from uid 65534 with EPERM; safe to skip.
  }
}

/** Deterministic recursive copy of plain files and directories with explicit world-readable modes. */
function exportTree(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true, mode: 0o755 });
  tryChmod(destDir, 0o755);

  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const destPath = join(destDir, entry.name);
    const stat = lstatSync(srcPath);

    if (stat.isDirectory()) {
      exportTree(srcPath, destPath);
    } else if (stat.isFile()) {
      const payload = readFileSync(srcPath);
      writeFileSync(destPath, payload, { mode: 0o644 });
      tryChmod(destPath, 0o644);
    }
  }
}

function main(): void {
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });
  }

  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');

  if (!existsSync(gameSrc)) {
    console.error(`Missing game/ directory beside main.ts: ${gameSrc}`);
    process.exitCode = 1;
    return;
  }
  if (!existsSync(shotsSrc)) {
    console.error(`Missing screenshots/ directory beside main.ts: ${shotsSrc}`);
    process.exitCode = 1;
    return;
  }

  exportTree(gameSrc, join(OUTPUT_DIR, 'game'));
  exportTree(shotsSrc, join(OUTPUT_DIR, 'screenshots'));

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, GATE_CAPS);
    const dossierPath = join(OUTPUT_DIR, 'dossier.json');
    writeFileSync(dossierPath, dossierBytes, { mode: 0o644 });
    tryChmod(dossierPath, 0o644);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`Emberbrook Allotments dossier rejected [${err.limit ?? 'rule'}]: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();
