#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sourceRoot = path.join(rootDir, '.agents', 'skills');
const targetRoot = path.join(rootDir, '.claude', 'skills');
const checkOnly = process.argv.includes('--check');

function walkFiles(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const out = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
      out.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return out;
}

const sourceFiles = walkFiles(sourceRoot);
if (sourceFiles.length === 0) {
  console.error('[skills] No skill files found under .agents/skills/.');
  process.exit(1);
}

if (checkOnly) {
  const targetFiles = walkFiles(targetRoot);
  const missing = sourceFiles.filter((f) => !targetFiles.includes(f));
  const extra = targetFiles.filter((f) => !sourceFiles.includes(f));
  const modified = [];

  for (const rel of sourceFiles) {
    if (!targetFiles.includes(rel)) continue;
    const srcContent = fs.readFileSync(path.join(sourceRoot, rel), 'utf8').replace(/\r\n/g, '\n');
    const dstContent = fs.readFileSync(path.join(targetRoot, rel), 'utf8').replace(/\r\n/g, '\n');
    if (srcContent !== dstContent) {
      modified.push(rel);
    }
  }

  if (missing.length || extra.length || modified.length) {
    console.error('[skills:check] .claude/skills/ is out of sync with .agents/skills/.');
    if (missing.length) console.error('  Missing:', missing.join(', '));
    if (extra.length) console.error('  Extra:', extra.join(', '));
    if (modified.length) console.error('  Modified:', modified.join(', '));
    console.error('Run `npm run skills:sync` to synchronize.');
    process.exit(1);
  }

  console.log(`[skills:check] OK: ${sourceFiles.length} skill file(s) synced between .agents/skills/ and .claude/skills/.`);
  process.exit(0);
}

fs.rmSync(targetRoot, { recursive: true, force: true });
for (const rel of sourceFiles) {
  const srcPath = path.join(sourceRoot, rel);
  const dstPath = path.join(targetRoot, rel);
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  const content = fs.readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n');
  fs.writeFileSync(dstPath, content, 'utf8');
}

console.log(`[skills:sync] Synchronized ${sourceFiles.length} skill file(s) from .agents/skills/ to .claude/skills/.`);
