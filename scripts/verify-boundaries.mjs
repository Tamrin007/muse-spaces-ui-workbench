#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const errors = [];
const warnings = [];

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

// 1. Required shallow workbench files
const requiredFiles = [
  'DESIGN.md',
  'AGENTS.md',
  'CLAUDE.md',
  'SPEC.md',
  'src/App.tsx',
  'src/types.ts',
  'src/styles/tokens.generated.css',
  'src/styles/tokens.css',
  'src/data/repository.ts',
  'src/data/repository.mock.ts',
  'src/data/useSpaceData.ts',
  'src/components/AppShell.tsx',
  'src/components/MainView.tsx',
  'src/components/WidgetView.tsx',
];

for (const rel of requiredFiles) {
  if (!fs.existsSync(path.join(rootDir, rel))) {
    errors.push(`Missing required workbench file: ${rel}`);
  }
}

// 2. Enforce flat src/components/ structure
const componentsDir = path.join(rootDir, 'src', 'components');
if (fs.existsSync(componentsDir)) {
  for (const entry of fs.readdirSync(componentsDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      errors.push(
        `Nested directory found in src/components/${entry.name}. Keep src/components/ flat per AGENTS.md.`,
      );
    }
  }
}

// 3. Enforce SpaceRepository boundary & DESIGN.md Don'ts in src/components/ and src/App.tsx
const uiFiles = [
  ...walkFiles(componentsDir).filter((f) => /\.(ts|tsx)$/.test(f)),
  path.join(rootDir, 'src', 'App.tsx'),
].filter((f) => fs.existsSync(f));

const forbiddenUiRules = [
  {
    regex: /\b(localStorage|sessionStorage)\b/,
    message: 'Direct Web Storage access is forbidden in UI files. Use src/data/useSpaceData.ts.',
  },
  {
    regex: /from\s+['"][^'"]*repository\.mock(?:\.ts)?['"]/,
    message: 'Importing repository.mock directly is forbidden in UI files.',
  },
  {
    regex: /from\s+['"][^'"]*\/repository(?:\.ts)?['"]/,
    message: 'Importing repository.ts directly in UI files is forbidden. Use src/data/useSpaceData.ts.',
  },
  {
    regex: /from\s+['"](?:@meta\/)?spaces-sdk(?:\/[^'"]*)?['"]/,
    message: 'Direct spaces-sdk usage is forbidden in UI files. Keep SDK code inside src/data/.',
  },
  {
    regex: /from\s+['"][^'"]*\/dev\//,
    message: 'UI files must not import from src/dev/.',
  },
  {
    regex: /\bshadow-(?:md|lg|xl|2xl)\b/,
    message: 'Heavy drop shadows violate DESIGN.md (use tonal layers and 1px hairline borders).',
  },
  {
    regex: /\bbg-(?:gradient|linear|radial|conic)-to-/,
    message: 'Background gradients violate DESIGN.md.',
  },
];

const rawHexRegex = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;

for (const file of uiFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  const content = fs.readFileSync(file, 'utf8');
  for (const rule of forbiddenUiRules) {
    if (rule.regex.test(content)) {
      errors.push(`${rel}: ${rule.message}`);
    }
  }
  const hexMatches = content.match(rawHexRegex);
  if (hexMatches && hexMatches.length > 0) {
    warnings.push(
      `${rel}: Found raw hex literal(s) (${[...new Set(hexMatches)].join(', ')}). Prefer --muse-* CSS variables from tokens.css.`,
    );
  }
}

// 4. Classic script / no-CDN / no-importmap guard across index.html and src/
const cdnCheckFiles = [
  path.join(rootDir, 'index.html'),
  ...walkFiles(path.join(rootDir, 'src')).filter((f) => /\.(ts|tsx|css)$/.test(f)),
].filter((f) => fs.existsSync(f));

const cdnRegex = /(?:type=["']importmap["']|https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com|esm\.sh|cdnjs\.cloudflare\.com))/i;

for (const file of cdnCheckFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  const content = fs.readFileSync(file, 'utf8');
  if (cdnRegex.test(content)) {
    errors.push(
      `${rel}: importmap or external CDN URL detected. Muse Spaces requires self-contained classic script bundling.`,
    );
  }
}

for (const warning of warnings) {
  console.warn(`[verify:boundaries] WARN: ${warning}`);
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`[verify:boundaries] ERROR: ${error}`);
  }
  process.exit(1);
}

console.log(
  `[verify:boundaries] OK: Checked ${uiFiles.length} UI file(s) and ${cdnCheckFiles.length} source file(s) (0 errors, ${warnings.length} warnings).`,
);
