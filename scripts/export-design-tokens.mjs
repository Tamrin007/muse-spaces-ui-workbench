#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const designPath = path.join(rootDir, 'DESIGN.md');
const outPath = path.join(rootDir, 'src', 'styles', 'tokens.generated.css');
const checkOnly = process.argv.includes('--check');

function runDesignMdExport() {
  const binName = process.platform === 'win32' ? 'designmd.cmd' : 'designmd';
  const localBin = path.join(rootDir, 'node_modules', '.bin', binName);

  const raw = execFileSync(localBin, ['export', '--format', 'css-tailwind', designPath], {
    cwd: rootDir,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });

  const normalized = raw.replace(/\r\n/g, '\n').trimEnd();
  return [
    '/* ============================================================================',
    ' * AUTO-GENERATED FROM DESIGN.md — DO NOT EDIT MANUALLY',
    ' * Run `npm run design:export` after updating DESIGN.md.',
    ' * ============================================================================ */',
    '',
    normalized,
    '',
  ].join('\n');
}

const expected = runDesignMdExport();

if (checkOnly) {
  if (!fs.existsSync(outPath)) {
    console.error('[design:check] Missing src/styles/tokens.generated.css. Run `npm run design:export`.');
    process.exit(1);
  }
  const actual = fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n');
  if (actual !== expected) {
    console.error('[design:check] src/styles/tokens.generated.css is out of sync with DESIGN.md.');
    console.error('Run `npm run design:export` to regenerate it.');
    process.exit(1);
  }
  console.log('[design:check] OK: src/styles/tokens.generated.css matches DESIGN.md.');
  process.exit(0);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, expected, 'utf8');
console.log(`[design:export] Generated ${path.relative(rootDir, outPath)} from DESIGN.md.`);
