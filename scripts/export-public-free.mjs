// One-way exporter from the private full-source repository to the public Free Core repository (SnowUI/SnowUI).
// Verifies zero Free->Pro dependencies and zero Pro file leakage in the exported tree.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tiers = JSON.parse(fs.readFileSync(path.join(root, 'config/component-tiers.json'), 'utf8'));
const freeSet = new Set(tiers.free);
const proSet = new Set(tiers.pro);

const PRO_ONLY_INTERNAL_FILES = new Set([
  'src/internal/ChartHoverPanel.svelte',
  'src/logic/table-context.svelte.ts',
  'src/logic/table-row-context.svelte.ts',
  'src/logic/overflow-actions.svelte.ts',
  'src/logic/chart-hover.ts',
  'src/logic/chart-scale.ts',
  'src/logic/chart-layout.ts',
  'src/logic/number-flow.ts',
  'src/logic/text-motion.ts',
]);

function checkTierClosure() {
  const overlap = tiers.free.filter((n) => proSet.has(n));
  if (overlap.length) {
    throw new Error(`component-tiers.json overlap between free and pro: ${overlap.join(', ')}`);
  }

  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'component-catalog.json'), 'utf8'));
  const allNames = new Set(catalog.components.map((c) => c.name));
  const missing = [...allNames].filter((n) => !freeSet.has(n) && !proSet.has(n));
  const stale = [...tiers.free, ...tiers.pro].filter((n) => !allNames.has(n));
  if (missing.length || stale.length) {
    throw new Error(
      `component-tiers.json mismatch: missing=[${missing.join(', ')}], stale=[${stale.join(', ')}]`,
    );
  }

  const badDeps = [];
  for (const item of catalog.components) {
    if (!freeSet.has(item.name)) continue;
    const srcPath = path.join(root, item.source);
    if (!fs.existsSync(srcPath)) continue;
    const code = fs.readFileSync(srcPath, 'utf8');
    for (const match of code.matchAll(/(?:import\s+[^;]*?from\s+|import\s*\(\s*)["']([^"']+\.svelte)["']/g)) {
      const depName = path.basename(match[1], '.svelte');
      if (proSet.has(depName)) {
        badDeps.push(`${item.name} -> ${depName}`);
      }
    }
  }
  if (badDeps.length) {
    throw new Error(`Free component depends on Pro component: ${badDeps.join(', ')}`);
  }
}

function filterIndexTs(source) {
  // Split into top-level export statements and drop any statement referencing a Pro component or Pro-only module.
  const proComponentPathRe = new RegExp(
    `from\\s+["']\\./(?:components/(?:${[...proSet].join('|')})\\.svelte|blocks(?:\\/|["'])|logic/(?:table-context|table-row-context|overflow-actions|chart-|number-flow|text-motion))`,
  );
  const lines = source.split('\n');
  const out = [];
  let buffer = [];
  let inStatement = false;

  const flush = () => {
    if (!buffer.length) return;
    const stmt = buffer.join('\n');
    buffer = [];
    inStatement = false;
    if (proComponentPathRe.test(stmt)) return;
    out.push(stmt);
  };

  for (const line of lines) {
    if (!inStatement && /^export\b/.test(line.trim())) {
      inStatement = true;
      buffer.push(line);
      if (/from\s+["'][^"']+["'];?\s*$/.test(line.trim())) flush();
    } else if (inStatement) {
      buffer.push(line);
      if (/from\s+["'][^"']+["'];?\s*$/.test(line.trim())) flush();
    } else {
      out.push(line);
    }
  }
  flush();
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}

function exportFreeRepo(targetDir) {
  checkTierClosure();
  const absTarget = path.resolve(targetDir);
  if (absTarget === root || absTarget.startsWith(root + path.sep)) {
    throw new Error('Export target directory must be outside the full-source components directory.');
  }
  fs.mkdirSync(absTarget, { recursive: true });

  const copyEntries = [
    '.github',
    '.gitignore',
    'package.json',
    'pnpm-lock.yaml',
    'tsconfig.json',
    'tsconfig.node.json',
    'svelte.config.js',
    'vite.config.ts',
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
    'README.md',
    'AGENTS.md',
    'llms.txt',
    'skills',
    'config/component-tiers.json',
    'tests/runtime-consumer',
    'scripts',
  ];

  for (const rel of copyEntries) {
    const src = path.join(root, rel);
    if (!fs.existsSync(src)) continue;
    const dst = path.join(absTarget, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.cpSync(src, dst, { recursive: true });
  }

  // Copy src/ filtering out Pro components, Pro blocks, Pro tests, and Pro-only internal modules.
  const copySrc = (relDir) => {
    const srcDir = path.join(root, relDir);
    if (!fs.existsSync(srcDir)) return;
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
      const rel = path.posix.join(relDir, entry.name);
      if (rel === 'src/blocks' || rel === 'src/demo' || rel === 'src/playground') continue;
      if (PRO_ONLY_INTERNAL_FILES.has(rel)) continue;
      if (entry.isDirectory()) {
        copySrc(rel);
      } else {
        const baseComponent = entry.name.replace(/(?:\.test\.ts|\.svelte)$/, '');
        if (rel.startsWith('src/components/') && proSet.has(baseComponent)) continue;
        const dst = path.join(absTarget, rel);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        if (rel === 'src/index.ts') {
          fs.writeFileSync(dst, filterIndexTs(fs.readFileSync(path.join(root, rel), 'utf8')));
        } else {
          fs.copyFileSync(path.join(root, rel), dst);
        }
      }
    }
  };
  copySrc('src');

  // Copy Free-only docs/ (guides, reference, README, and Free component docs).
  const freeSlugs = new Set(
    tiers.free.map((name) =>
      name
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .toLowerCase(),
    ),
  );
  const copyDocs = (relDir) => {
    const srcDir = path.join(root, relDir);
    if (!fs.existsSync(srcDir)) return;
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
      const rel = path.posix.join(relDir, entry.name);
      if (rel === 'docs/components' || rel === 'docs/zh/components') {
        const compDir = path.join(root, rel);
        for (const sub of fs.readdirSync(compDir, { withFileTypes: true })) {
          const slug = sub.name.replace(/\.md$/, '');
          if (!freeSlugs.has(slug)) continue;
          const dst = path.join(absTarget, rel, sub.name);
          fs.mkdirSync(path.dirname(dst), { recursive: true });
          fs.cpSync(path.join(compDir, sub.name), dst, { recursive: true });
        }
        continue;
      }
      if (entry.isDirectory()) copyDocs(rel);
      else {
        const dst = path.join(absTarget, rel);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.copyFileSync(path.join(root, rel), dst);
      }
    }
  };
  copyDocs('docs');

  // Filter component-discovery.json to Free components only.
  const discovery = JSON.parse(fs.readFileSync(path.join(root, 'component-discovery.json'), 'utf8'));
  const filteredComponents = {};
  for (const [k, v] of Object.entries(discovery.components || {})) {
    if (freeSet.has(k)) filteredComponents[k] = v;
  }
  fs.writeFileSync(
    path.join(absTarget, 'component-discovery.json'),
    `${JSON.stringify({ ...discovery, components: filteredComponents }, null, 2)}\n`,
  );

  // Strip internal/table-toolbar export from exported package.json and enable --minify on build.
  const pkgPath = path.join(absTarget, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  if (pkg.exports && pkg.exports['./internal/table-toolbar']) {
    delete pkg.exports['./internal/table-toolbar'];
  }
  if (pkg.scripts && pkg.scripts.build && !pkg.scripts.build.includes('--minify')) {
    pkg.scripts.build = `${pkg.scripts.build} --minify`;
  }
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  // Strip Pro-only runtime consumer fixtures so `pnpm test:runtime` validates Free Core cleanly.
  const consumerSrc = path.join(absTarget, 'tests/runtime-consumer/src');
  if (fs.existsSync(consumerSrc)) {
    for (const entry of fs.readdirSync(consumerSrc, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.svelte')) {
        fs.rmSync(path.join(consumerSrc, entry.name), { force: true });
      }
    }
    const consumerPage = path.join(consumerSrc, 'routes/+page.svelte');
    fs.writeFileSync(
      consumerPage,
      `<script lang="ts">
import * as SnowUI from '@snowui-design-system/components';
import { LocaleProvider, Image, Button, Frame, Input, Separator, Card, Badge, Tooltip } from '@snowui-design-system/components';
import { Frame as LegacyFrame } from '@snowui-design-system/components/compat';
import '@snowui-design-system/components/styles';
let clicks = $state(0);
let value = $state('SnowUI');
const sameFrame = LegacyFrame === Frame && Object.keys(SnowUI).filter((name) => /^Frame/.test(name)).join() === 'Frame';
</script>
<svelte:head><title>SnowUI Free Core validation</title></svelte:head>
<p data-testid="identity">{sameFrame ? 'identity-ok' : 'identity-failed'}</p>
<LocaleProvider locale="en-US">
  <Card>
    <Frame column>
      <Button onclick={() => clicks++}>Count {clicks}</Button>
      <Input aria-label="Name" bind:value />
      <span data-testid="bound">{value}</span>
      <Separator />
      <Badge value={clicks} />
      <Tooltip content="Tip"><span>Hover</span></Tooltip>
      <Image src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'/%3E" alt="default media" size={80} previewMode="none" />
    </Frame>
  </Card>
</LocaleProvider>
<LegacyFrame><span>Legacy snippet</span></LegacyFrame>
`,
    );
    const verifyBrowser = path.join(absTarget, 'tests/runtime-consumer/verify-browser.mjs');
    fs.writeFileSync(
      verifyBrowser,
      `import { chromium } from 'playwright';
const url = process.argv[2] || process.env.RUNTIME_URL || 'http://127.0.0.1:5219/';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'networkidle' });
const idText = await page.getByTestId('identity').textContent();
if (idText?.trim() !== 'identity-ok') throw new Error('identity check failed: ' + idText);
const boundText = await page.getByTestId('bound').textContent();
if (boundText?.trim() !== 'SnowUI') throw new Error('bound check failed: ' + boundText);
await page.getByRole('button', { name: /Count 0/ }).click();
await page.getByRole('button', { name: /Count 1/ }).waitFor({ timeout: 5000 });
await browser.close();
console.log('Free Core runtime consumer browser check passed.');
`,
    );
  }

  // Zero-Pro-leak static check on exported tree.
  const leaked = [];
  const verify = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (path.relative(absTarget, full) === 'src/blocks') leaked.push('src/blocks');
        else verify(full);
      } else {
        const rel = path.relative(absTarget, full).split(path.sep).join('/');
        if (rel.startsWith('src/components/')) {
          const base = entry.name.replace(/(?:\.test\.ts|\.svelte)$/, '');
          if (proSet.has(base)) leaked.push(rel);
        }
      }
    }
  };
  verify(path.join(absTarget, 'src'));
  if (leaked.length) {
    throw new Error(`Zero-Pro-leak check failed! Found Pro files in export: ${leaked.join(', ')}`);
  }

  console.log(`Exported Free Core (${freeSet.size} components, 0 Pro leaks) to ${absTarget}`);
}

const args = process.argv.slice(2);
if (args.includes('--check')) {
  checkTierClosure();
  console.log(`Tier closure check passed: ${freeSet.size} Free / ${proSet.size} Pro, 0 Free->Pro dependencies.`);
} else {
  const outIdx = args.indexOf('--out');
  const outDir = outIdx >= 0 ? args[outIdx + 1] : args[0];
  if (!outDir) {
    console.error('Usage: node scripts/export-public-free.mjs --check | --out <target-dir>');
    process.exit(1);
  }
  exportFreeRepo(outDir);
}
