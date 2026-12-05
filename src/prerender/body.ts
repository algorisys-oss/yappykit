/**
 * Builds the static HTML body for one prerendered page.
 *
 * This is NOT server-side rendering of the Solid components: the tool routes
 * import browser-only code (Canvas, WASM, the zen-ui build), so they cannot be
 * evaluated in Node. Instead the same message data that feeds the components
 * feeds a plain string emitter here. The wording therefore cannot drift between
 * the prerendered page and the rendered one — only the markup can, and the
 * markup is not what gets indexed.
 *
 * The SPA clears #root and takes over on mount (see src/index.tsx), so this
 * content is what a crawler, a no-JS visitor, and every visitor during the
 * moment before the bundle executes actually see.
 *
 * Utility classes used here are picked up by UnoCSS via the `content.filesystem`
 * entry in uno.config.ts.
 */
import { getLocale, type Locale, type LocaleCode } from '../i18n/locales';
import {
  BUILD_GUIDE_TOOLS,
  categoryFor,
  pathFor,
  relatedFor,
  slugFor,
  toolsFor,
  ROUTES,
  categoriesFor,
  categoryRouteKey,
  toolCategory,
  type AnyToolKey,
  type BuildGuideTool,
  type Category,
  type RouteKey,
} from '../i18n/routes';
import { SUPPORT_EMAIL } from '../content/contact';
import { EXPLAINER_INTRO, EXPLAINER_SECTIONS, EXPLAINER_UPDATED } from '../content/how-it-works';
import { BUILD_GUIDES } from '../content/build-guides';
import { BUILD_GUIDE_META } from '../content/build-guide-meta';
import { parts } from '../i18n/format';
import { TERMS_INTRO, TERMS_SECTIONS, TERMS_UPDATED } from '../content/terms';
import { supportFor, bestBrowsers, SUPPORT_VERIFIED } from '../core/capability/support';
import { capabilitiesFor } from '../lib/tool-capabilities';
import { toolInfo } from '../lib/tools';
import { pageCopy } from './tool-copy';
import {
  PRIVACY_LEAD,
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
  emphasise,
} from '../content/privacy';
import type { Messages } from '../i18n/messages/en';
import { esc } from './head';
import { VERSION } from '../version';
import { contributeUrl } from '../lib/support';
import { SPONSOR_CONTACT, gridViews, headlineView, sponsorRel, toolSponsorView, type SponsorView } from '../content/sponsor';
import {
  BOARD_SLOTS,
  CATEGORY_GLYPHS,
  categoryLabel,
  categoryLinks,
  categoryStyle,
  sectionFor,
  toolCountText,
} from '../lib/categories';
import { yappySvg } from '../lib/yappy-art';
import { isBeta } from '../lib/tool-status';
import { VISITORS_30D, roundDown, showsVisitors } from '../lib/visitors';

const YAPPYDRAW = 'https://yappydraw.com';

/** Render a template whose {tokens} map to HTML fragments, in translator order. */
function tpl(template: string, map: Record<string, string>): string {
  return parts(template)
    .map((p) => ('text' in p ? esc(p.text) : (map[p.token] ?? `{${p.token}}`)))
    .join('');
}

/**
 * Mirrors components/Header.tsx and components/CategoryNav.tsx. The search box
 * and the theme toggle are omitted because neither does anything without
 * JavaScript, but the category links are real anchors: they are how a crawler
 * reaches the hub pages, and hreflang alone is a hint rather than a crawl path.
 */
function header(key: RouteKey | 'not-found', locale: LocaleCode, m: Messages): string {
  const here = sectionFor(key === 'not-found' ? 'home' : key);
  const item = (href: string, label: string, active: boolean, style = '') =>
    `<li><a href="${href}"${active ? ' aria-current="page"' : ''}${style ? ` style="${style}"` : ''} class="${style ? 'yk-navchip ' : ''}inline-flex h-10 items-center whitespace-nowrap border-b-2 text-sm no-underline transition ${
      active
        ? 'border-[var(--cat,var(--yk-board-edge))] font-semibold text-fg'
        : 'border-transparent text-muted hover:border-border hover:text-fg'
    }">${esc(label)}</a></li>`;
  const nav = [
    item(pathFor('home', locale), m.common.backToTools, key === 'home'),
    ...categoryLinks(m, locale).map((l) =>
      item(l.href, l.label, l.category === here, categoryStyle(l.category)),
    ),
  ].join('');

  return `<header class="sticky top-0 z-20 border-b-2 border-line bg-bg">
  <div class="mx-auto flex h-14 max-w-[1120px] items-center gap-3 px-5">
    <a href="${pathFor('home', locale)}" class="flex shrink-0 items-center gap-2 no-underline" aria-label="YappyKit">
      ${yappySvg('h-10 w-9')}
      <span class="yk-brand hidden sm:inline">YappyKit</span>
      <span class="hidden max-w-[20rem] text-xs leading-tight text-muted xl:inline-block">${esc(m.common.tagline)}</span>
    </a>
    <div class="ms-auto flex shrink-0 items-center gap-2">
      <span class="hidden rounded-full border-2 border-line bg-[var(--yk-cat-data)] px-3 py-1 text-xs font-bold text-[var(--yk-cat-data-ink)] lg:inline-block">${esc(m.common.headerNoUploads)}</span>
    </div>
  </div>
  <nav aria-label="${esc(m.common.categoryNav)}" class="border-t border-border">
    <ul class="mx-auto my-0 flex max-w-[1120px] list-none items-center gap-5 overflow-x-auto px-5 py-0 yk-no-scrollbar">${nav}</ul>
  </nav>
</header>`;
}

/** Crumb chips; the last one is the current page. Mirrors the hub and ToolHero. */
function crumbs(items: { href?: string; label: string }[], m: Messages, cls = ''): string {
  return `<nav aria-label="${esc(m.common.breadcrumbLabel)}"><ol class="yk-crumbs ${cls}">${items
    .map((c) =>
      c.href
        ? `<li><a href="${c.href}">${esc(c.label)}</a></li>`
        : `<li><span aria-current="page">${esc(c.label)}</span></li>`,
    )
    .join('')}</ol></nav>`;
}

function categoryPage(category: Category, locale: LocaleCode, m: Messages): string {
  const keys = toolsFor(locale, category);
  const name = m.categories.names[category];
  return `<main>
  <div class="yk-hub-hero" style="${categoryStyle(category)}">
    <div class="mx-auto max-w-[1120px] px-5">
      ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { label: name }], m)}
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 class="yk-display yk-hub-title">${esc(name)}</h1>
          <p class="mb-0 mt-2 max-w-[56ch] text-[1.05rem]">${esc(m.categories.intro)}</p>
        </div>
        <p class="yk-count m-0 text-[1.6rem]">${esc(toolCountText(m, keys.length))}</p>
      </div>
    </div>
  </div>
  <div class="mx-auto max-w-[1120px] px-5 pb-16 pt-8">
    <div class="yk-cards">${keys.map((k) => toolCard(k, locale, m)).join('')}</div>
  </div>
</main>`;
}

/**
 * The footer carries the site-wide policy links AND a real <a> to every locale.
 * Those links are how a crawler discovers the translated pages in the first
 * place — hreflang alone is a hint, not a crawl path.
 */
function footer(key: RouteKey, locale: LocaleCode, m: Messages, locales: readonly Locale[]): string {
  const note = tpl(m.common.footerNote, {
    privacy: `<a href="/privacy" class="text-fg underline hover:text-accent">${esc(m.common.footerPrivacyLink)}</a>`,
  });
  // Must mirror src/components/Footer.tsx: this is the copy a crawler and a
  // visitor without JavaScript actually see.
  const heart =
    `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="inline-block text-danger" role="img" aria-label="${esc(m.common.footerHeart)}">` +
    '<path d="M12 21s-7.5-4.6-9.6-9A5.4 5.4 0 0 1 12 6.5 5.4 5.4 0 0 1 21.6 12c-2.1 4.4-9.6 9-9.6 9z" /></svg>';
  const madeBy = tpl(m.common.footerMadeBy, {
    heart,
    maker:
      '<a href="https://x.com/rajeshpillai" rel="me external noopener" target="_blank" class="inline-flex items-center gap-1 text-muted underline hover:text-accent">' +
      '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>@rajeshpillai</a>',
  });
  const langs = locales.map((l) => {
    const href = pathFor(key, l.code);
    const current = l.code === locale;
    return `<li><a href="${href}" hreflang="${l.code}" lang="${l.code}" rel="external"${current ? ' aria-current="true"' : ''} class="text-muted no-underline hover:text-accent${current ? ' font-semibold text-fg' : ''}">${esc(l.name)}</a></li>`;
  }).join('');

  // Mirrors the same block in components/Footer.tsx; absent when the build
  // environment supplies no payment URL.
  const url = contributeUrl();
  const contribute = url
    ? `<div class="mb-4">
      <a href="${esc(url)}" rel="external noopener" target="_blank" class="inline-flex items-center gap-1.5 rounded bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent no-underline transition hover:bg-accent hover:text-accent-fg">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9A5.4 5.4 0 0 1 12 6.5 5.4 5.4 0 0 1 21.6 12c-2.1 4.4-9.6 9-9.6 9z" /></svg>
        ${esc(m.common.contribute)}
      </a>
      <p class="mt-2 max-w-prose text-xs text-muted">${esc(m.common.contributeNote)}</p>
    </div>`
    : '';

  return `<footer class="border-t border-border">
  <div class="mx-auto max-w-4xl px-6 py-8">
    <nav class="mb-3 flex gap-4 text-sm" aria-label="${esc(m.common.footerNav)}">
      <a href="${pathFor('home', locale)}" class="text-muted no-underline hover:text-accent">${esc(m.common.footerHome)}</a>
      <a href="${pathFor('about', locale)}" class="text-muted no-underline hover:text-accent">${esc(m.common.footerAbout)}</a>
      <a href="/privacy" class="text-muted no-underline hover:text-accent">${esc(m.common.footerPrivacy)}</a>
      <a href="/terms" class="text-muted no-underline hover:text-accent">${esc(m.common.footerTerms)}</a>
      <a href="${pathFor('contact', locale)}" class="text-muted no-underline hover:text-accent">${esc(m.common.footerContact)}</a>
      <a href="/how-it-works" class="text-muted no-underline hover:text-accent">${esc(m.common.footerHowItWorks)}</a>
      ${locale === 'en' ? `<a href="/build" class="text-muted no-underline hover:text-accent">Build guides</a>` : ''}
    </nav>
    <nav aria-label="${esc(m.common.languageLabel)}" class="mb-4">
      <ul class="flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs">${langs}</ul>
    </nav>
    <div class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
      <p class="m-0 flex items-center gap-1">${madeBy}</p>
      <span aria-hidden="true">·</span>
      <a href="https://github.com/algorisys-oss/yappykit" rel="external noopener" target="_blank" class="inline-flex items-center gap-1 text-muted no-underline hover:text-accent">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" /></svg>
        ${esc(m.common.footerStar)}
      </a>
    </div>
    ${contribute}
    <div class="text-xs text-muted"><span class="font-mono">v${esc(VERSION)}</span></div>
    <p class="mt-4 max-w-2xl text-xs text-muted">${note}</p>
  </div>
</footer>`;
}

/**
 * One tool as a deck card. Mirrors components/ToolCard.tsx, minus the preview
 * picture (a Solid component) and the star, which only works with JavaScript.
 */
function toolCard(k: AnyToolKey, locale: LocaleCode, m: Messages): string {
  const t = toolInfo(k, m);
  const c = toolCategory(k);
  return `<article class="yk-card" style="${categoryStyle(c)}">
      <div class="yk-card-band">
        <span class="yk-card-kicker">${esc(categoryLabel(m, c))}</span>
        <a href="${pathFor(k, locale)}" class="yk-card-title">${esc(t.title)}</a>
      </div>
      <p class="yk-card-blurb">${esc(t.blurb)}</p>
      <div class="yk-card-foot"><span>${esc(m.landing.openTool)} <span aria-hidden="true">→</span>${
        isBeta(k) ? `<span class="yk-tag">${esc(m.common.betaLabel)}</span>` : ''
      }</span></div>
    </article>`;
}

/** The board with START in the middle. Mirrors components/Board.tsx, at rest. */
function board(locale: LocaleCode, m: Messages): string {
  const l = m.landing;
  const cats: (Category | 'blank')[] = [...categoriesFor(locale)];
  while (cats.length < BOARD_SLOTS.length - 1) cats.push('blank');
  const squares = [...cats.slice(0, BOARD_SLOTS.length - 1), 'hand' as const]
    .map((sq, i) => {
      const slot = BOARD_SLOTS[i]!;
      const pos = `--c:${slot.c};--r:${slot.r}`;
      if (sq === 'blank')
        return `<div class="yk-space yk-space-blank" style="${pos}" data-side="${slot.side}" aria-hidden="true"></div>`;
      if (sq === 'hand')
        return `<a href="#your-hand" class="yk-space yk-space-hand" style="${pos}" data-side="${slot.side}"><span class="yk-space-band">${tpl(l.handCount, { s: '0', r: '0' })}</span><span class="yk-space-body"><span class="yk-space-name">${esc(l.handTitle)}</span></span></a>`;
      return `<a href="${pathFor(categoryRouteKey(sq), locale)}" class="yk-space" style="${categoryStyle(sq)};${pos}" data-side="${slot.side}" data-cat="${sq}"><span class="yk-space-band">${esc(toolCountText(m, toolsFor(locale, sq).length))}</span><span class="yk-space-body"><span class="yk-space-name">${esc(categoryLabel(m, sq))}</span><svg class="yk-space-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${CATEGORY_GLYPHS[sq]}"/></svg></span></a>`;
    })
    .join('');
  return `<div class="yk-board" role="group" aria-label="${esc(l.boardLabel)}">${squares}
    <div class="yk-start">
      <div>
        <p class="yk-start-kicker m-0">${esc(l.startKicker)}</p>
        <h2 class="yk-display yk-start-title">${esc(l.startTitle)}</h2>
        <p class="mb-4 mt-0 max-w-[44ch] text-[0.95rem] text-muted">${esc(l.startBody)}</p>
        <label class="yk-cta" for="yk-start-file">${esc(l.startPick)}</label>
        <input id="yk-start-file" type="file" class="sr-only" disabled>
        <p class="mb-0 mt-3 flex items-center gap-1.5 text-[0.82rem] text-muted">${esc(l.startPromise)}</p>
      </div>
      <div class="yk-start-dog">${yappySvg('h-full w-full')}</div>
    </div>
  </div>`;
}

function landing(locale: LocaleCode, m: Messages): string {
  const l = m.landing;
  const total = toolsFor(locale).length;
  const decks = categoriesFor(locale)
    .map((c) => {
      const keys = toolsFor(locale, c);
      const href = pathFor(categoryRouteKey(c), locale);
      return `<div class="yk-deck" style="${categoryStyle(c)}">
        <div class="yk-deck-head">
          <a href="${href}" class="yk-chip">${esc(categoryLabel(m, c))}</a>
          <span class="text-sm text-muted">${esc(toolCountText(m, keys.length))}</span>
          <a href="${href}" class="ms-auto text-sm font-bold text-fg">${esc(l.openDeck)} <span aria-hidden="true">→</span></a>
        </div>
        <div class="yk-cards">${keys.slice(0, 4).map((k) => toolCard(k, locale, m)).join('')}</div>
      </div>`;
    })
    .join('');
  const rules = l.valueProps
    .map((v) => `<li><b>${esc(v.title)}</b><span class="text-sm opacity-90">${esc(v.body)}</span></li>`)
    .join('');
  const sisterFeatures = l.sisterFeatures.map((f) => `<li>${esc(f)}</li>`).join('');

  return `<main class="mx-auto max-w-[1120px] px-5 pb-10">
  <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-4 pt-5">
    <h1 class="yk-display m-0 text-[1.35rem] text-edge sm:text-[1.6rem]">${esc(l.h1)}</h1>
    <span class="text-sm font-semibold text-muted">${esc(toolCountText(m, total))}</span>${
      showsVisitors()
        ? `<span class="text-sm text-muted">· ${tpl(l.visitors, { n: new Intl.NumberFormat(locale).format(roundDown(VISITORS_30D)) })}</span>`
        : ''
    }${poweredBy(m)}
  </div>
  ${board(locale, m)}

  <section id="your-hand" class="pt-12" aria-labelledby="hand-h">
    <h2 id="hand-h" class="yk-display yk-h2">${esc(l.handTitle)}</h2>
    <p class="yk-lede">${esc(l.handSub)}</p>
    <div class="yk-empty">${yappySvg('h-[74px] w-16 shrink-0')}<p class="m-0">${esc(l.handEmpty)}</p></div>
  </section>

  ${sponsorGrid(m, pathFor('contact', locale))}

  <section class="pt-10" aria-labelledby="decks-h">
    <h2 id="decks-h" class="yk-display yk-h2">${esc(l.decksTitle)}</h2>
    <p class="yk-lede">${esc(l.decksSub)}</p>
    ${decks}
  </section>

  <section class="pt-14" aria-labelledby="rules-h">
    <div class="yk-rules">
      <div>
        <h2 id="rules-h" class="yk-display yk-h2">${esc(l.rulesTitle)}</h2>
        <p><strong>${esc(l.checkLabel)}</strong> ${esc(l.checkBody)}</p>
        <p class="mt-3"><a href="/how-it-works" class="font-bold underline">${esc(m.common.footerHowItWorks)} →</a></p>
      </div>
      <ol>${rules}</ol>
    </div>
  </section>

  <section class="pt-14">
    <h2 class="yk-display m-0 text-[1.6rem]">${esc(l.sisterHeading)}</h2>
    <p class="mt-2 max-w-2xl text-muted">${esc(l.sisterBody)}</p>
    <ul class="mt-3 max-w-2xl list-disc space-y-1 ps-5 text-sm text-muted">${sisterFeatures}</ul>
    <a href="${YAPPYDRAW}" target="_blank" rel="noopener" class="yk-cta yk-cta-ghost mt-5 text-sm">
      ${esc(l.sisterCta)} <span aria-hidden="true">↗</span><span class="sr-only">${esc(l.sisterNewWindow)}</span>
    </a>
  </section>
</main>`;
}

function toolPage(key: AnyToolKey, locale: LocaleCode, m: Messages): string {
  // The technical article is English only (see content/articles), so the
  // translated pages simply do not carry it rather than carrying it in the
  // wrong language.
  const bestNames = bestBrowsers(capabilitiesFor(key)).map((b) => b.label);
  const best = bestNames.length
    ? `<p class="mt-3 text-sm font-medium text-fg">${tpl(m.content.browserBest, {
        browsers: esc(
          new Intl.ListFormat(locale, { style: 'long', type: 'disjunction' }).format(bestNames),
        ),
      })}</p>`
    : '';

  // The same table the BrowserSupport component renders, minus the live verdict
  // on the reader's own browser, which no prerender can know.
  const browsers = supportFor(capabilitiesFor(key))
    .map(
      (b) => `<li class="flex items-baseline justify-between gap-3 rounded border border-border bg-surface px-3 py-2">
        <span class="text-sm font-medium text-fg">${esc(b.label)}</span>
        <span class="text-xs text-muted">${
          b.minVersion === null
            ? esc(m.content.browserNever)
            : tpl(m.content.browserVersion, { version: esc(String(b.minVersion)) })
        }${
          b.minVersion === null || b.fastVersion === null
            ? b.minVersion === null
              ? ''
              : ` &middot; ${esc(m.content.browserDegraded)}`
            : b.fastVersion > b.minVersion
              ? ` &middot; ${tpl(m.content.browserFastFrom, { version: esc(String(b.fastVersion)) })}`
              : ''
        }</span>
      </li>`,
    )
    .join('');

  const t = pageCopy(key, m, locale);
  const piece = t.article;
  const article = piece
    ? `<article>
      <h2 class="text-xl font-bold">${esc(piece.heading)}</h2>
      <div class="mt-3 space-y-3 text-sm leading-relaxed text-fg">${piece.paragraphs
        .map((p) => `<p class="max-w-prose">${esc(p)}</p>`)
        .join('')}</div>
    </article>`
    : '';
  const c = t.content;
  const related = relatedFor(key);

  return `<main class="mx-auto max-w-2xl px-6 py-12">
  <header style="${categoryStyle(toolCategory(key))}">
    ${crumbs(
      [
        { href: pathFor('home', locale), label: m.common.breadcrumbHome },
        { href: pathFor(categoryRouteKey(toolCategory(key)), locale), label: m.categories.names[toolCategory(key)] },
        { label: t.heroTitle },
      ],
      m,
      'text-muted',
    )}
    <div class="min-w-0">
      <h1 class="yk-display yk-tool-title">${esc(t.heroTitle)}</h1>
      <p class="mb-0 mt-2 max-w-prose text-sm text-muted">${esc(t.heroNote)}</p>
    </div>
  </header>

  <div class="mt-8 min-h-[16rem] rounded-lg border border-dashed border-border p-6">
    <noscript><p class="text-sm text-muted">${esc(t.heroNote)}</p></noscript>
  </div>

  <section class="mt-16 space-y-10 break-words border-t border-border pt-10">
    <div>
      <h2 class="text-xl font-bold">${esc(m.content.howItWorksHeading)}</h2>
      <div class="mt-3 space-y-3 text-sm leading-relaxed text-fg">
        ${c.howItWorks.map((p) => `<p class="max-w-prose">${esc(p)}</p>`).join('')}
      </div>
    </div>

    <div>
      <h2 class="text-xl font-bold">${esc(m.content.howToUseHeading)}</h2>
      <ol class="mt-3 max-w-prose list-none space-y-3 p-0">
        ${c.steps
          .map(
            (s, i) => `<li class="flex gap-3 text-sm text-fg">
          <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-fg">${i + 1}</span>
          <span class="leading-relaxed">${esc(s)}</span>
        </li>`,
          )
          .join('')}
      </ol>
    </div>

    <div>
      <h2 class="text-xl font-bold">${esc(m.content.goodToKnowHeading)}</h2>
      <ul class="mt-3 max-w-prose list-disc space-y-1 ps-5 text-sm leading-relaxed text-fg">
        ${c.tips.map((t2) => `<li>${esc(t2)}</li>`).join('')}
      </ul>
    </div>

    <div>
      <h2 class="text-xl font-bold">${esc(m.content.browserHeading)}</h2>
      <ul class="mt-3 grid list-none gap-2 p-0 sm:grid-cols-2">${browsers}</ul>
      ${best}
      <p class="mt-2 max-w-prose text-xs text-muted">${esc(m.content.browserNote)}</p>
      <p class="mt-1 text-xs text-muted">${tpl(m.content.browserVerified, { date: esc(SUPPORT_VERIFIED) })}</p>
    </div>

    ${article}

    ${toolSponsor(m, key, pathFor('contact', locale))}

    <div>
      <h2 class="text-xl font-bold">${esc(m.content.faqHeading)}</h2>
      <div class="mt-3">
        ${c.faqs
          .map(
            (f) => `<details class="border-b border-border py-3">
          <summary class="cursor-pointer text-sm font-medium text-fg">${esc(f.q)}</summary>
          <p class="mt-2 max-w-prose text-sm leading-relaxed text-muted">${esc(f.a)}</p>
        </details>`,
          )
          .join('')}
      </div>
    </div>

    <div>
      <h2 class="text-xl font-bold">${esc(m.content.relatedHeading)}</h2>
      <div class="mt-3 grid gap-3 sm:grid-cols-2">
        ${related
          .map(
            (k) => `<a href="${pathFor(k, locale)}" class="flex flex-col rounded-lg border border-border bg-surface p-4 no-underline transition hover:border-accent">
          <span class="text-sm font-semibold text-fg">${esc(toolInfo(k, m).title)}</span>
          <span class="mt-1 text-xs text-muted">${esc(toolInfo(k, m).blurb)}</span>
        </a>`,
          )
          .join('')}
      </div>
    </div>

    ${
      locale === 'en' && (BUILD_GUIDE_TOOLS as readonly string[]).includes(key)
        ? `<p class="rounded border border-border bg-surface p-4 text-sm text-fg">
             <a href="/build/${esc(slugFor(key, 'en'))}" class="text-accent underline">How this tool was built</a>
             &mdash; a step-by-step account of the engine, the code and what went wrong.
           </p>`
        : ''
    }
    <p class="text-xs text-muted">${esc(m.content.verifyNote)}</p>
  </section>
</main>`;
}

function about(locale: LocaleCode, m: Messages): string {
  const a = m.about;
  const how1 = tpl(a.howBody1, {
    file: `<strong>${esc(a.howBody1File)}</strong>`,
    page: `<strong>${esc(a.howBody1Page)}</strong>`,
  });
  const outro = tpl(a.outro, {
    privacy: `<a href="/privacy" class="text-accent underline">${esc(a.outroPrivacy)}</a>`,
    browse: `<a href="${pathFor('home', locale)}" class="text-accent underline">${esc(a.outroBrowse)}</a>`,
  });
  return `<main class="mx-auto max-w-2xl px-6 py-12">
  ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { label: m.common.footerAbout }], m)}
  <h1 class="text-3xl font-bold">${esc(a.h1)}</h1>
  <p class="mt-4 max-w-prose text-lg text-muted">${esc(a.intro)}</p>
  <div class="mt-10 space-y-10 text-sm leading-relaxed text-fg">
    <section>
      <h2 class="text-xl font-bold">${esc(a.whoHeading)}</h2>
      <p class="mt-3 max-w-prose text-sm leading-relaxed text-fg">${esc(a.whoBody)}</p>
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(a.whyHeading)}</h2>
      <p class="mt-3 max-w-prose">${esc(a.whyBody1)}</p>
      <p class="mt-3 max-w-prose">${esc(a.whyBody2)}</p>
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(a.howHeading)}</h2>
      <p class="mt-3 max-w-prose">${how1}</p>
      <p class="mt-3 max-w-prose">${esc(a.howBody2)}</p>
      <p class="mt-3 max-w-prose"><a href="/how-it-works" class="text-accent underline">${esc(m.common.footerHowItWorks)} &rarr;</a></p>
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(a.isHeading)}</h2>
      <ul class="mt-3 max-w-prose list-disc space-y-1 ps-5">${a.isPoints.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(a.toolsHeading)}</h2>
      <div class="mt-3 grid gap-3 sm:grid-cols-2">${toolsFor(locale).map((k) => toolCard(k, locale, m)).join('')}</div>
    </section>
    <p class="border-t border-border pt-6 text-muted">${outro}</p>
  </div>
</main>`;
}

/**
 * The Terms of Use, rendered in full.
 *
 * Unlike the other single-locale page, this one IS prerendered with its body: a
 * liability disclaimer that only appears once JavaScript has run is not much of
 * a disclaimer, and it must be readable by a crawler, an AdSense reviewer and a
 * visitor with scripts blocked alike.
 */
function contact(locale: LocaleCode, m: Messages): string {
  const c = m.contact;
  const list = (items: readonly string[]) =>
    `<ul class="mt-3 max-w-prose list-disc space-y-1 ps-5">${items
      .map((i) => `<li>${esc(i)}</li>`)
      .join('')}</ul>`;

  return `<main class="mx-auto max-w-2xl px-6 py-12">
  ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { label: m.common.footerContact }], m)}
  <h1 class="text-3xl font-bold">${esc(c.h1)}</h1>
  <p class="mt-4 max-w-prose text-lg text-muted">${esc(c.intro)}</p>
  <div class="mt-10 space-y-10 text-sm leading-relaxed text-fg">
    <section>
      <h2 class="text-xl font-bold">${esc(c.emailHeading)}</h2>
      <p class="mt-3 max-w-prose"><a href="mailto:${esc(SUPPORT_EMAIL)}" class="text-accent underline">${esc(SUPPORT_EMAIL)}</a></p>
      <p class="mt-3 max-w-prose">${esc(c.emailBody)}</p>
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(c.goodHeading)}</h2>
      ${list(c.goodPoints)}
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(c.expectHeading)}</h2>
      <p class="mt-3 max-w-prose">${esc(c.expectBody)}</p>
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(c.cannotHeading)}</h2>
      <p class="mt-3 max-w-prose">${esc(c.cannotBody)}</p>
      ${list(c.cannotPoints)}
    </section>
    <section>
      <h2 class="text-xl font-bold">${esc(c.operatorHeading)}</h2>
      <p class="mt-3 max-w-prose">${esc(c.operatorBody)}</p>
    </section>
    <p class="border-t border-border pt-6 text-muted">
      <a href="/privacy" class="text-accent underline">Privacy Policy</a>
      &middot;
      <a href="/terms" class="text-accent underline">Terms of Use</a>
      &middot;
      <a href="${pathFor('home', locale)}" class="text-accent underline">${esc(m.common.footerHome)}</a>
    </p>
  </div>
</main>`;
}

function howItWorks(locale: LocaleCode, m: Messages): string {
  const toc = EXPLAINER_SECTIONS.map(
    (sec) => `<li><a href="#${esc(sec.id)}" class="text-accent underline">${esc(sec.heading)}</a></li>`,
  ).join('');

  const sections = EXPLAINER_SECTIONS.map((sec) => {
    const paras = sec.paragraphs.map((x) => `<p class="mt-3 max-w-prose">${esc(x)}</p>`).join('');
    const bullets = sec.bullets
      ? `<ul class="mt-3 max-w-prose list-disc space-y-1 ps-5">${sec.bullets
          .map((b) => `<li>${esc(b)}</li>`)
          .join('')}</ul>`
      : '';
    return `<section id="${esc(sec.id)}">
      <h2 class="text-xl font-bold">${esc(sec.heading)}</h2>
      ${paras}${bullets}
    </section>`;
  }).join('');

  return `<main class="mx-auto max-w-2xl px-6 py-12">
  ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { label: m.common.footerHowItWorks }], m)}
  <h1 class="text-3xl font-bold">How YappyKit works</h1>
  <p class="mt-4 max-w-prose text-lg text-muted">${esc(EXPLAINER_INTRO)}</p>
  <p class="mt-4 text-sm text-muted">Last updated: ${esc(EXPLAINER_UPDATED)}</p>
  <nav class="mt-8 rounded border border-border bg-surface p-4" aria-label="On this page">
    <h2 class="text-sm font-semibold">On this page</h2>
    <ul class="mt-2 space-y-1 text-sm">${toc}</ul>
  </nav>
  <div class="mt-10 space-y-10 text-sm leading-relaxed text-fg">
    ${sections}
    <p class="border-t border-border pt-6">
      Want it tool by tool, with the code?
      <a href="/build" class="text-accent underline">Read the build guides</a>.
    </p>
    <p class="text-muted">
      See our <a href="/privacy" class="text-accent underline">Privacy Policy</a> for what the
      page itself does, or
      <a href="${pathFor('home', locale)}" class="text-accent underline">browse the tools</a>.
    </p>
  </div>
</main>`;
}

function buildIndex(locale: LocaleCode, m: Messages): string {
  const items = BUILD_GUIDE_TOOLS.map((tool) => {
    const g = BUILD_GUIDES[tool];
    return `<li class="border-b border-border pb-8 last:border-b-0">
      <h2 class="text-xl font-bold">
        <a href="${pathFor(`build/${tool}`, 'en')}" class="text-accent no-underline hover:underline">${esc(BUILD_GUIDE_META[tool].title)}</a>
      </h2>
      <p class="mt-2 max-w-prose text-sm leading-relaxed text-fg">${esc(g.intro)}</p>
      <p class="mt-3 text-sm text-muted">Uses the tool:
        <a href="${pathFor(tool, locale)}" class="text-accent underline">${esc(m.tools[tool].title)}</a>
      </p>
    </li>`;
  }).join('');

  return `<main class="mx-auto max-w-2xl px-6 py-12">
  ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { label: 'Build guides' }], m)}
  <h1 class="text-3xl font-bold">Build guides</h1>
  <p class="mt-4 max-w-prose text-lg text-muted">How the tools on this site were actually made: the engine choices, the code, and the mistakes. Written for people who want to build something similar, or who want to check that the privacy claims hold up before trusting them.</p>
  <p class="mt-4 max-w-prose text-sm text-muted">These are English only. They are long technical writing whose value is precision, and a machine-translated approximation of a precise claim is just a wrong claim.</p>
  <ul class="mt-10 space-y-8">${items}</ul>
  <p class="mt-10 border-t border-border pt-6 text-sm text-muted">
    For the shorter version that covers the whole site rather than one tool, see
    <a href="/how-it-works" class="text-accent underline">how YappyKit works</a>.
  </p>
</main>`;
}

function buildGuide(tool: BuildGuideTool, locale: LocaleCode, m: Messages): string {
  const g = BUILD_GUIDES[tool];
  const stack = g.stack.map((x) => `<li>${esc(x)}</li>`).join('');
  const toc = g.sections
    .map((sec) => `<li><a href="#${esc(sec.id)}" class="text-accent underline">${esc(sec.heading)}</a></li>`)
    .join('');

  const sections = g.sections.map((sec) => {
    const paras = sec.paragraphs.map((x) => `<p class="mt-3 max-w-prose">${esc(x)}</p>`).join('');
    const bullets = sec.bullets
      ? `<ul class="mt-3 max-w-prose list-disc space-y-1 ps-5">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
      : '';
    // Wide code scrolls inside its own box; the page itself must never scroll sideways.
    const code = sec.code
      ? `<figure class="mt-4">
          <figcaption class="text-xs text-muted">${esc(sec.code.caption)}</figcaption>
          <pre class="mt-1 overflow-x-auto rounded border border-border bg-surface p-3 text-xs leading-relaxed"><code>${esc(sec.code.source)}</code></pre>
        </figure>`
      : '';
    return `<section id="${esc(sec.id)}">
      <h2 class="text-xl font-bold">${esc(sec.heading)}</h2>
      ${paras}${bullets}${code}
    </section>`;
  }).join('');

  const pitfalls = g.pitfalls.map((x) => `<li>${esc(x)}</li>`).join('');

  return `<main class="mx-auto max-w-2xl px-6 py-12">
  ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { href: '/build', label: 'Build guides' }, { label: BUILD_GUIDE_META[tool].title }], m)}
  <h1 class="mt-2 text-3xl font-bold">${esc(BUILD_GUIDE_META[tool].title)}</h1>
  <p class="mt-4 max-w-prose text-lg text-muted">${esc(g.intro)}</p>
  <div class="mt-8 rounded border border-border bg-surface p-4">
    <h2 class="text-sm font-semibold">What it is built with</h2>
    <ul class="mt-2 list-disc space-y-1 ps-5 text-sm text-fg">${stack}</ul>
  </div>
  <nav class="mt-6 rounded border border-border bg-surface p-4" aria-label="On this page">
    <h2 class="text-sm font-semibold">On this page</h2>
    <ul class="mt-2 space-y-1 text-sm">${toc}</ul>
  </nav>
  <div class="mt-10 space-y-10 text-sm leading-relaxed text-fg">
    ${sections}
    <section id="pitfalls">
      <h2 class="text-xl font-bold">What went wrong</h2>
      <p class="mt-3 max-w-prose">The most useful part of any build write-up, and the part usually left out.</p>
      <ul class="mt-3 max-w-prose list-disc space-y-2 ps-5">${pitfalls}</ul>
    </section>
    <p class="border-t border-border pt-6 text-muted">
      Use the tool: <a href="${pathFor(tool, locale)}" class="text-accent underline">${esc(m.tools[tool].title)}</a>
      &middot;
      <a href="/how-it-works" class="text-accent underline">How YappyKit works</a>
    </p>
  </div>
</main>`;
}

function terms(locale: LocaleCode, m: Messages): string {
  const sections = TERMS_SECTIONS.map((sec) => {
    const paras = sec.paragraphs.map((p) => `<p class="mt-2">${esc(p)}</p>`).join('');
    const bullets = sec.bullets
      ? `<ul class="mt-3 list-disc space-y-1 ps-5">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
      : '';
    return `<section id="${esc(sec.id)}">
      <h2 class="text-lg font-semibold">${esc(sec.heading)}</h2>
      ${paras}${bullets}
    </section>`;
  }).join('');

  return `<main class="mx-auto max-w-2xl px-6 py-12">
  ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { label: m.common.footerTerms }], m)}
  <h1 class="text-3xl font-bold">Terms of Use</h1>
  <p class="mt-2 text-sm text-muted">Last updated: ${esc(TERMS_UPDATED)}</p>
  <div class="mt-8 space-y-8 text-sm leading-relaxed text-fg">
    <section><p>${esc(TERMS_INTRO)}</p></section>
    ${sections}
    <p class="border-t border-border pt-6 text-muted">
      See also our <a href="/privacy" class="text-accent underline">Privacy Policy</a>, or
      <a href="${pathFor('home', locale)}" class="text-accent underline">browse the tools</a>.
    </p>
  </div>
</main>`;
}

/**
 * The Privacy Policy, rendered in full.
 *
 * This used to emit an empty body, so the static page carried a heading and no
 * policy: correct for anyone with JavaScript, useless to a crawler or an
 * AdSense reviewer without it. The words come from ../content/privacy, the same
 * module the Solid route reads, so the two cannot drift.
 */
function privacy(locale: LocaleCode, m: Messages): string {
  // Escape first, then add the emphasis tags, so nothing in the content module
  // can inject markup.
  const em = (text: string) =>
    emphasise(text)
      .map((part) => (part.em ? `<em>${esc(part.text)}</em>` : esc(part.text)))
      .join('');

  const sections = PRIVACY_SECTIONS.map((sec) => {
    const paras = (sec.paragraphs ?? []).map((p) => `<p class="mt-2">${em(p)}</p>`).join('');

    const table = sec.table
      ? `<div class="mt-3 overflow-x-auto rounded border border-border">
      <table class="w-full text-left">
        <thead><tr class="bg-surface text-muted">${sec.table.columns
          .map((c) => `<th class="px-3 py-2 font-medium">${esc(c)}</th>`)
          .join('')}</tr></thead>
        <tbody>${sec.table.rows
          .map(
            (row) =>
              `<tr class="border-t border-border">${row
                .map((cell) => {
                  const tone =
                    cell.tone === 'good'
                      ? ' font-semibold text-success'
                      : cell.tone === 'muted'
                        ? ' text-muted'
                        : '';
                  return `<td class="px-3 py-2${tone}">${esc(cell.text)}</td>`;
                })
                .join('')}</tr>`,
          )
          .join('')}</tbody>
      </table>
    </div>`
      : '';

    const bullets = sec.bullets
      ? `<ul class="mt-2 list-disc space-y-1 ps-5">${sec.bullets
          .map(
            (b) =>
              `<li>${b.label ? `<strong>${esc(b.label)}</strong> ` : ''}${esc(b.text)}</li>`,
          )
          .join('')}</ul>`
      : '';

    const email = sec.email
      ? `<p class="mt-2"><a class="text-accent underline" href="mailto:${esc(sec.email)}">${esc(sec.email)}</a>.</p>`
      : '';

    return `<section id="${esc(sec.id)}">
      <h2 class="text-lg font-semibold">${esc(sec.heading)}</h2>
      ${paras}${table}${bullets}${email}
    </section>`;
  }).join('');

  return `<main class="mx-auto max-w-2xl px-6 py-12">
  ${crumbs([{ href: pathFor('home', locale), label: m.common.breadcrumbHome }, { label: m.common.footerPrivacy }], m)}
  <h1 class="text-3xl font-bold">Privacy Policy</h1>
  <p class="mt-2 text-sm text-muted">Last updated: ${esc(PRIVACY_UPDATED)}</p>
  <div class="mt-8 space-y-8 text-sm leading-relaxed text-fg">
    <section><p>${esc(PRIVACY_LEAD.before)} <strong>${esc(PRIVACY_LEAD.claim)}</strong> ${esc(PRIVACY_LEAD.after)}</p></section>
    ${sections}
    <p class="border-t border-border pt-6 text-muted">
      See also our <a href="/terms" class="text-accent underline">Terms of Use</a>, or
      <a href="${pathFor('home', locale)}" class="text-accent underline">go back to YappyKit</a>.
    </p>
  </div>
</main>`;
}

function notFound(locale: LocaleCode, m: Messages): string {
  return `<main class="mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center">
  <p class="text-5xl font-bold text-accent">404</p>
  <h1 class="mt-4 text-2xl font-bold">${esc(m.notFound.h1)}</h1>
  <p class="mt-2 max-w-prose text-sm text-muted">${esc(m.notFound.body)}</p>
  <a href="${pathFor('home', locale)}" class="mt-8 inline-flex items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg no-underline">${esc(m.notFound.cta)}</a>
</main>`;
}

export interface BodyOptions {
  key: RouteKey | 'not-found';
  locale: LocaleCode;
  messages: Messages;
  /**
   * The locales actually published. MUST be the shipped set: a switcher listing
   * a locale with no pages hands crawlers and readers a row of 404s.
   */
  locales: readonly Locale[];
}

/** The full contents of #root for a prerendered page. */
export function buildBody({ key, locale, messages, locales }: BodyOptions): string {
  let main: string;
  if (key === 'home') main = landing(locale, messages);
  else if (key === 'about') main = about(locale, messages);
  else if (key === 'not-found') main = notFound(locale, messages);
  else if (key === 'terms') main = terms(locale, messages);
  else if (key === 'privacy') main = privacy(locale, messages);
  else if (key === 'contact') main = contact(locale, messages);
  else if (key === 'how-it-works') main = howItWorks(locale, messages);
  else if (key === 'build') main = buildIndex(locale, messages);
  else if (key.startsWith('build/'))
    main = buildGuide(key.slice('build/'.length) as BuildGuideTool, locale, messages);
  else if (categoryFor(key)) main = categoryPage(categoryFor(key)!, locale, messages);
  else main = toolPage(key as AnyToolKey, locale, messages);

  // An unlocalized page has one URL for every language, so its language
  // switcher points at each language's home page. Mirrors components/Footer.
  const footerKey: RouteKey =
    key === 'not-found' ||
    !ROUTES[key].localized ||
    key === 'privacy' ||
    key === 'terms' ||
    key === 'how-it-works' ||
    key === 'build' ||
    key.startsWith('build/')
      ? 'home'
      : key;
  return [header(key, locale, messages), main, footer(footerKey, locale, messages, locales)]
    .filter(Boolean)
    .join('\n');
}

export { getLocale };

/** Mirrors components/Sponsors.tsx, from the same view functions in content/sponsor. */
function slotLink(v: SponsorView, cls: string, inner: string): string {
  const rel = sponsorRel(v);
  return `<a href="${esc(v.href)}"${rel ? ` rel="${rel}" target="_blank"` : ''} class="${cls}">${inner}</a>`;
}

function slotLogo(v: SponsorView): string {
  if (v.logo) return `<img src="${esc(v.logo)}" alt="" width="40" height="40" class="h-10 w-10 shrink-0 rounded object-contain" />`;
  return v.external
    ? ''
    : '<span class="grid h-10 w-10 shrink-0 place-items-center rounded border-2 border-dashed border-border font-mono text-lg font-black text-muted" aria-hidden="true">+</span>';
}

function toolSponsor(m: Messages, key: string, contactHref: string): string {
  const v = toolSponsorView(m, key, contactHref);
  const link = slotLink(
    v,
    'shrink-0 rounded border border-border px-3 py-1.5 text-xs font-medium text-fg no-underline transition hover:border-accent hover:text-accent',
    esc(v.cta),
  );
  return `<aside aria-label="${esc(m.content.sponsorLabel)}" class="box-border min-h-[7.5rem] rounded-lg border border-border bg-surface p-4" data-sponsor>
      <p class="m-0 text-xs font-semibold uppercase tracking-wider text-muted">${esc(m.content.sponsorLabel)}</p>
      <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3">
        ${slotLogo(v)}
        <div class="min-w-48 flex-1">
          <p class="m-0 text-sm font-semibold text-fg">${esc(v.title)}</p>
          <p class="m-0 mt-1 max-w-prose text-xs leading-relaxed text-muted">${esc(v.line)}</p>
        </div>
        ${link}
      </div>
    </aside>`;
}

function poweredBy(m: Messages): string {
  const v = headlineView(m);
  if (!v) return '';
  return `<span class="text-sm text-muted" data-sponsor-headline>· ${esc(m.content.poweredBy)} ${slotLink(v, 'font-semibold text-fg underline hover:text-accent', esc(v.title))}<span class="hidden sm:inline"> · ${esc(v.line)}</span></span>`;
}

function sponsorGrid(m: Messages, contactHref: string): string {
  const tiles = gridViews(m, contactHref)
    .map(
      (v) =>
        `<li class="min-w-0">${slotLink(
          v,
          `box-border flex h-full min-w-0 items-center gap-3 rounded-lg border bg-surface p-3 no-underline transition hover:border-accent ${v.external ? 'border-border' : 'border-dashed border-border'}`,
          `${slotLogo(v)}<span class="min-w-0"><span class="block truncate text-sm font-semibold text-fg">${esc(v.title)}</span><span class="block text-xs leading-snug text-muted">${esc(v.line)}</span></span>`,
        )}</li>`,
    )
    .join('');
  return `<section class="pt-12" aria-labelledby="sponsors-h" data-sponsor-grid>
    <h2 id="sponsors-h" class="yk-display yk-h2">${esc(m.content.sponsoredBy)}</h2>
    <ul class="mt-3 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">${tiles}</ul>
    <p class="m-0 mt-3 text-sm text-muted" data-sponsor-contact>${esc(m.content.sponsorOnX)} <a href="${SPONSOR_CONTACT.href}" rel="noopener" target="_blank" class="font-semibold text-fg underline hover:text-accent">${esc(SPONSOR_CONTACT.handle)}</a></p>
  </section>`;
}
