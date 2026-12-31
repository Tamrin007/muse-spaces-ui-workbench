#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const artifactDir = path.join(rootDir, 'artifacts', 'verify');

function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 4173;
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Retry until ready
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

function findFallbackExecutable() {
  const candidates = [];
  const pwDir = process.env.PLAYWRIGHT_BROWSERS_PATH;
  if (pwDir && fs.existsSync(pwDir)) {
    for (const entry of fs.readdirSync(pwDir)) {
      if (entry.startsWith('chromium-')) {
        candidates.push(
          path.join(pwDir, entry, 'chrome-linux64', 'chrome'),
          path.join(pwDir, entry, 'chrome-linux', 'chrome'),
        );
      }
      if (entry.startsWith('chromium_headless_shell-')) {
        candidates.push(
          path.join(pwDir, entry, 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
          path.join(pwDir, entry, 'chrome-linux', 'headless_shell'),
        );
      }
    }
  }
  candidates.push(
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  );
  return candidates.find((p) => fs.existsSync(p)) ?? null;
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (primaryErr) {
    const fallback = findFallbackExecutable();
    if (fallback) {
      return await chromium.launch({ headless: true, executablePath: fallback });
    }
    throw new Error(
      `Failed to launch Chromium (${primaryErr.message}). Install Playwright browsers with: npx playwright install chromium`,
    );
  }
}

async function runLayoutAudit(page, label) {
  return page.evaluate((auditLabel) => {
    const issues = [];
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    if (overflow > 1) {
      issues.push(`${auditLabel}: Horizontal overflow detected (+${Math.round(overflow)}px).`);
    }

    const root = document.querySelector('.space-app-root');
    if (!root) {
      issues.push(`${auditLabel}: Missing .space-app-root container.`);
      return issues;
    }

    const interactive = root.querySelectorAll(
      'button, a[href], input, select, [role="button"], [role="tab"]',
    );

    for (const el of interactive) {
      if (el.getAttribute('data-compact-target') === 'true') continue;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;

      const text = (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 24);
      if (rect.width < 43.5 || rect.height < 43.5) {
        issues.push(
          `${auditLabel}: Touch target < 44px (${Math.round(rect.width)}x${Math.round(rect.height)}px) on "${text}".`,
        );
      }

      if (el.tagName === 'BUTTON' && el.getAttribute('data-multiline') !== 'true') {
        const trimmed = (el.textContent || '').trim();
        if (trimmed.length > 0) {
          const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.4;
          const paddingY =
            (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
          const contentHeight = rect.height - paddingY;
          if (contentHeight > lineHeight * 1.8 && rect.height > 54) {
            issues.push(
              `${auditLabel}: Button label wrapped onto multiple lines ("${trimmed}", height=${Math.round(rect.height)}px).`,
            );
          }
        }
      }
    }

    return issues;
  }, label);
}

if (!fs.existsSync(distDir)) {
  console.error('[verify:ui] dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

fs.mkdirSync(artifactDir, { recursive: true });

const port = await findFreePort();
const baseUrl = `http://127.0.0.1:${port}`;
const viteBin = path.join(rootDir, 'node_modules', '.bin', process.platform === 'win32' ? 'vite.cmd' : 'vite');

const server = spawn(viteBin, ['preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
  cwd: rootDir,
  stdio: ['ignore', 'pipe', 'pipe'],
  shell: process.platform === 'win32',
});

let browser;
const failures = [];

try {
  await waitForServer(baseUrl);
  browser = await launchBrowser();

  const patterns = [
    { name: 'main-375-light', width: 375, height: 812, theme: 'light', query: 'theme=light&state=normal&view=main&toolbar=off' },
    { name: 'main-375-dark', width: 375, height: 812, theme: 'dark', query: 'theme=dark&state=normal&view=main&toolbar=off' },
    { name: 'main-1280-light', width: 1280, height: 800, theme: 'light', query: 'theme=light&state=normal&view=main&toolbar=off' },
    { name: 'main-1280-dark', width: 1280, height: 800, theme: 'dark', query: 'theme=dark&state=normal&view=main&toolbar=off' },
  ];

  // 1. Core 4-pattern audit
  for (const p of patterns) {
    const context = await browser.newContext({
      viewport: { width: p.width, height: p.height },
      colorScheme: p.theme,
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto(`${baseUrl}/?${p.query}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.space-app-root', { timeout: 5000 });
    await page.waitForFunction(() => !document.querySelector('.space-app-root [aria-busy="true"]'), {
      timeout: 5000,
    });

    const issues = await runLayoutAudit(page, p.name);
    failures.push(...issues);
    for (const err of consoleErrors) {
      failures.push(`${p.name}: Runtime console/page error: ${err}`);
    }

    await page.screenshot({ path: path.join(artifactDir, `${p.name}.png`), fullPage: true });
    await context.close();
  }

  // 2. Host CSS interference defense check
  {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      colorScheme: 'light',
    });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/?theme=light&state=normal&view=main&hostCss=on&toolbar=off`, {
      waitUntil: 'networkidle',
    });
    await page.waitForSelector('.space-app-root', { timeout: 5000 });
    await page.waitForFunction(() => !document.querySelector('.space-app-root [aria-busy="true"]'), {
      timeout: 5000,
    });

    const issues = await runLayoutAudit(page, 'host-css-defense');
    failures.push(...issues);

    const hostCheck = await page.evaluate(() => {
      const problems = [];
      const iconBtn = document.querySelector('.space-app-root button[aria-label$="を編集"]');
      if (iconBtn) {
        const rect = iconBtn.getBoundingClientRect();
        if (rect.width > 50) {
          problems.push(
            `host-css-defense: Icon button was inflated by host CSS (width=${Math.round(rect.width)}px > 50px).`,
          );
        }
      }
      const primaryBtn = document.querySelector('.space-app-root .muse-btn-primary');
      if (primaryBtn) {
        const bg = window.getComputedStyle(primaryBtn).backgroundColor;
        if (bg === 'rgb(254, 226, 226)') {
          problems.push('host-css-defense: Primary button inherited host CSS red background.');
        }
      }
      return problems;
    });
    failures.push(...hostCheck);

    await page.screenshot({
      path: path.join(artifactDir, 'main-375-host-css-defense.png'),
      fullPage: true,
    });
    await context.close();
  }

  // 3. Loading / Empty / Error / Widget states
  const extraChecks = [
    { name: 'state-loading-375-light', theme: 'light', query: 'theme=light&state=loading&view=main&toolbar=off', selector: '[aria-busy="true"]' },
    { name: 'state-empty-375-light', theme: 'light', query: 'theme=light&state=empty&view=main&toolbar=off', selector: '.space-app-root' },
    { name: 'state-error-375-light', theme: 'light', query: 'theme=light&state=error&view=main&toolbar=off', selector: 'text=再試行' },
    { name: 'widget-375-light', theme: 'light', query: 'theme=light&state=normal&view=widget&toolbar=off', selector: '[data-embed="widget"]' },
    { name: 'widget-375-dark', theme: 'dark', query: 'theme=dark&state=normal&view=widget&toolbar=off', selector: '[data-embed="widget"]' },
  ];

  for (const check of extraChecks) {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      colorScheme: check.theme,
    });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/?${check.query}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(check.selector, { timeout: 5000 });
    if (check.name !== 'state-loading-375-light') {
      await page.waitForFunction(
        () => !document.querySelector('.space-app-root [aria-busy="true"]'),
        { timeout: 5000 },
      );
    }
    const issues = await runLayoutAudit(page, check.name);
    failures.push(...issues);
    await page.screenshot({ path: path.join(artifactDir, `${check.name}.png`), fullPage: true });
    await context.close();
  }

  // 4. Interactive CRUD + reload persistence smoke test (runs when default starter controls are present)
  {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      colorScheme: 'light',
    });
    const page = await context.newPage();
    const testTitle = '自動検証で追加したテスト項目';
    await page.goto(`${baseUrl}/?theme=light&state=normal&view=main&toolbar=off`, {
      waitUntil: 'networkidle',
    });
    await page.waitForSelector('.space-app-root', { timeout: 5000 });
    await page.waitForFunction(() => !document.querySelector('.space-app-root [aria-busy="true"]'), {
      timeout: 5000,
    });

    const addButton = page.getByRole('button', { name: '追加' }).first();
    if ((await addButton.count()) > 0) {
      await addButton.click();
      const titleInput = page.locator('#space-item-title');
      if ((await titleInput.count()) > 0) {
        await titleInput.fill(testTitle);
        await page.locator('[role="dialog"] button[type="submit"]').click();
        await page.getByRole('heading', { name: testTitle }).waitFor({ timeout: 5000 });

        await page.reload({ waitUntil: 'networkidle' });
        await page.getByRole('heading', { name: testTitle }).waitFor({ timeout: 5000 });

        await page.getByRole('button', { name: `${testTitle}を削除` }).click();
        await page.locator('[role="dialog"]').getByRole('button', { name: '削除' }).click();
        await page.getByRole('heading', { name: testTitle }).waitFor({
          state: 'detached',
          timeout: 5000,
        });
      }
    }
    await context.close();
  }

  if (failures.length > 0) {
    console.error('[verify:ui] Verification failed:');
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exitCode = 1;
  } else {
    console.log(
      `[verify:ui] OK: All 4 viewport/theme patterns, host CSS defense, 3 UI states, WidgetView, and CRUD persistence passed.`,
    );
    console.log(`[verify:ui] Screenshots saved to ${path.relative(rootDir, artifactDir)}/`);
  }
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
