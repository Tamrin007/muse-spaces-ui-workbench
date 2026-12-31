#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const strictMode = process.argv.includes('--strict');

const specPath = path.join(rootDir, 'SPEC.md');
const templatePath = path.join(rootDir, 'prompts', 'muse-handoff.template.md');
const typesPath = path.join(rootDir, 'src', 'types.ts');
const repoPath = path.join(rootDir, 'src', 'data', 'repository.ts');
const outDir = path.join(rootDir, 'handoff');
const outPath = path.join(outDir, 'MUSE_HANDOFF.md');

function walkPortableSrc(dir, baseDir = rootDir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(baseDir, full).replace(/\\/g, '/');
    if (rel === 'src/dev' || rel === 'src/main.tsx' || rel === 'src/vite-env.d.ts') {
      continue;
    }
    if (entry.isDirectory()) {
      files.push(...walkPortableSrc(full, baseDir));
    } else if (entry.isFile()) {
      files.push(rel);
    }
  }
  return files;
}

function parseSpecMetadata(specContent) {
  const fmMatch = specContent.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  let status = 'unknown';
  let appName = '';

  if (fmMatch) {
    const statusMatch = fmMatch[1].match(/^status:\s*(.+)$/m);
    if (statusMatch) status = statusMatch[1].trim().replace(/^["']|["']$/g, '');
    const appMatch = fmMatch[1].match(/^app_name:\s*(.+)$/m);
    if (appMatch) appName = appMatch[1].trim().replace(/^["']|["']$/g, '');
  }

  if (!appName) {
    const titleMatch = specContent.match(/^-\s+\*\*アプリ名:\*\*\s*(.+)$/m);
    if (titleMatch) appName = titleMatch[1].trim();
  }

  const hasPlaceholder = /\[アプリ名を入力\]|\[例：/.test(specContent);
  return { status, appName: appName || '（SPEC.md 未記入）', hasPlaceholder };
}

function extractSyncSection(specContent) {
  const match = specContent.match(/## 5\.\s*[^\n]+\n([\s\S]*?)(?=\n## 6\.|$)/);
  return match ? match[1].trim() : '- 特記なし（`SPEC.md` を参照）';
}

const specContent = fs.readFileSync(specPath, 'utf8');
const templateContent = fs.readFileSync(templatePath, 'utf8');
const typesContent = fs.readFileSync(typesPath, 'utf8').trimEnd();
const repoContent = fs.readFileSync(repoPath, 'utf8').trimEnd();

const meta = parseSpecMetadata(specContent);
if (meta.status === 'draft' || meta.hasPlaceholder) {
  const warning =
    '[handoff] Warning: SPEC.md is still marked `status: draft` or contains template placeholders.';
  if (strictMode) {
    console.error(warning);
    console.error('Finalize SPEC.md (`status: ready`) before generating a production handoff.');
    process.exit(1);
  }
  console.warn(warning);
}

const portableFiles = [
  'DESIGN.md',
  'SPEC.md',
  ...walkPortableSrc(path.join(rootDir, 'src')),
];

const fileListMarkdown = portableFiles.map((file) => `- \`${file}\``).join('\n');
const syncSection = extractSyncSection(specContent);
const generatedAt = new Date().toISOString();

const rendered = templateContent
  .replace('{{APP_NAME}}', meta.appName)
  .replace('{{GENERATED_AT}}', generatedAt)
  .replace('{{FILE_LIST}}', fileListMarkdown)
  .replace('{{SYNC_SECTION}}', syncSection)
  .replace('{{TYPES_TS}}', typesContent)
  .replace('{{REPOSITORY_TS}}', repoContent);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, rendered, 'utf8');

console.log(`[handoff] Generated ${path.relative(rootDir, outPath)} (${portableFiles.length} portable files listed).`);
