#!/usr/bin/env node
/**
 * Static prerender step. Runs after `vite build`.
 *
 * WHY THIS EXISTS: the app is a client-rendered SPA on static hosting, so
 * without this every route is served the home page's <head> — including its
 * canonical, which tells Google that every tool page is a duplicate of the home
 * page. Runtime head patching happens after JS executes, far too late for a
 * canonical and useless to any crawler that does not run JS.
 *
 * The render logic is TypeScript sharing the app's own route table and message
 * data, so it is compiled through Vite's SSR build (no extra dependency, no
 * duplicated route list) and then imported and run.
 */
import { build } from 'vite';
import { rm, readFile } from 'node:fs/promises';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const WORK = path.resolve('.prerender');
const DIST = path.resolve('dist');

/** Same stamps vite.config.ts defines. This build does not read that config. */
async function stamps() {
  const { version } = JSON.parse(await readFile('package.json', 'utf8'));
  let commit = '';
  try {
    commit = execSync('git rev-parse --short HEAD', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    // A build without git still prerenders; it just cannot name the commit.
  }
  let visitors = 0;
  try {
    const raw = Number((await readFile('.visitors', 'utf8')).trim());
    if (Number.isInteger(raw) && raw >= 0) visitors = raw;
  } catch {
    // No figure fetched: the prerendered page states nothing about visitors,
    // which must match what the client bundle does. See src/lib/visitors.ts.
  }
  return {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(commit),
    __VISITORS_30D__: JSON.stringify(visitors),
    __CF_SITE_TAG__: JSON.stringify(process.env.CF_SITE_TAG ?? ''),
  };
}

/**
 * Which commit last touched each source file, for the sitemap's per-page
 * <lastmod> (src/prerender/lastmod.ts). A shallow clone would date every file
 * to its one commit, which is the build-date lie again, so it counts as none.
 *
 * Cloudflare Pages checks out a shallow clone, so the history is fetched
 * first. The mirror it builds holds one commit per release, which dates each
 * page by the release that last changed it.
 */
function gitHistory() {
  try {
    const git = (args, timeout) =>
      execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024, timeout });
    if (git('rev-parse --is-shallow-repository').trim() === 'true') {
      try {
        git('fetch --unshallow --quiet', 120_000);
      } catch {
        // No network or no remote: the sitemap goes out without dates.
      }
      if (git('rev-parse --is-shallow-repository').trim() === 'true') return null;
    }
    return git('log --format=@%cs --name-only -- src');
  } catch {
    return null;
  }
}

/** Tool key to page module name, from the loaders in src/index.tsx. */
async function routeFiles() {
  const src = await readFile('src/index.tsx', 'utf8');
  const map = {};
  for (const m of src.matchAll(/'([a-z0-9-]+)': lazy\(\(\) => import\('\.\/routes\/tools\/([^']+)'\)\)/g)) map[m[1]] = m[2];
  return map;
}

async function main() {
  await build({
    configFile: false,
    define: await stamps(),
    logLevel: 'error',
    build: {
      ssr: path.resolve('src/prerender/render.ts'),
      outDir: WORK,
      emptyOutDir: true,
      minify: false,
      target: 'node22',
      rollupOptions: { output: { entryFileNames: 'render.mjs', format: 'esm' } },
    },
  });

  const mod = await import(pathToFileURL(path.join(WORK, 'render.mjs')).href);
  const report = await mod.renderAll(DIST, gitHistory(), await routeFiles());

  await rm(WORK, { recursive: true, force: true });

  console.log(`\n  prerendered ${report.pages} pages · locales: ${report.locales.join(', ')}`);
  if (report.missing.length) {
    // Loud, but not fatal: an untranslated locale is simply not published. It is
    // absent from the sitemap and from every hreflang cluster, so Google is
    // never told about a page that does not exist.
    console.log(
      `  NOT PUBLISHED (no translation yet): ${report.missing.join(', ')}\n` +
        `  Add src/i18n/messages/<locale>.ts and register it in messages/all.ts to ship one.`,
    );
  }
  console.log('  sitemap.xml + robots.txt + 404.html + _redirects written\n');
}

main().catch((err) => {
  console.error('\nPrerender failed:\n', err);
  process.exit(1);
});
