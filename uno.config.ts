import { defineConfig, presetWind } from 'unocss';

// UnoCSS theme keys map onto zen-ui-core's --zen-color-* custom properties, so
// our utility classes (landing pages, local components) and zen's own
// components resolve to ONE palette. Light/dark follows `data-theme` on <html>.
// Values are hex vars (not alpha-composable) — avoid `/opacity` utilities on
// these; use the *-soft / surface / muted tokens for lighter surfaces instead.
export default defineConfig({
  presets: [presetWind()],
  /*
   * Make the border utilities actually draw.
   *
   * `border` and `border-t` only ever set a WIDTH. CSS defaults border-style to
   * `none`, and a border with no style computes to 0px however wide it claims to
   * be, so every bordered box on the site was rendering flat: the file inputs,
   * the result tables, the footer's own top rule. Tailwind avoids this with a
   * preflight; UnoCSS ships its resets separately and this project loads none,
   * so the one rule that matters is stated here rather than pulling in a whole
   * reset that would also restyle typography and spacing.
   *
   * The pairing is deliberate: `border-style: solid` alone would make every
   * element render its default `medium` width, so the width has to be zeroed at
   * the same time. Elements then show a border only where a utility asks.
   */
  preflights: [
    {
      getCSS: () => `*,::before,::after{border-width:0;border-style:solid;border-color:var(--zen-color-border)}`,
    },
  ],
  // The prerendered static HTML (src/prerender) is emitted by a separate SSR
  // build, so its markup never passes through the client module graph and Uno
  // would not see the utility classes it uses. Scan it from disk instead, or
  // the prerendered page — the one crawlers and no-JS visitors see — ships
  // unstyled.
  content: {
    filesystem: ['src/prerender/**/*.ts'],
    // UnoCSS's default pipeline matches .tsx/.jsx/.vue/.html and NOT plain .ts,
    // so without widening it the files above are read and then silently
    // discarded — the prerendered page ships with classes that have no CSS.
    // Keep the upstream default and add the prerender sources to it.
    pipeline: {
      include: [
        /\.(vue|svelte|[jt]sx|mdx?|astro|elm|php|phtml|html)($|\?)/,
        /src[\\/]prerender[\\/].*\.ts$/,
      ],
    },
  },
  theme: {
    colors: {
      bg: 'var(--zen-color-background)',
      fg: 'var(--zen-color-foreground)',
      surface: 'var(--zen-color-muted)', // soft neutral background
      muted: 'var(--zen-color-muted-fg)', // secondary/muted text
      border: 'var(--zen-color-border)',
      // Theme-aware yellow for the landing page's tool count; see
      // src/styles/tokens.css for why it is not one value.
      highlight: 'var(--yk-highlight)',
      // Game Night (src/styles/tokens.css). `cat` is whatever category the
      // nearest element set in --cat / --cat-ink, so one card or space
      // component serves all thirteen colours.
      board: 'var(--yk-board)',
      edge: 'var(--yk-board-edge)',
      line: 'var(--yk-line)',
      start: 'var(--yk-start)',
      cta: { DEFAULT: 'var(--yk-cta)', fg: 'var(--yk-cta-ink)' },
      cat: { DEFAULT: 'var(--cat)', ink: 'var(--cat-ink)' },
      accent: {
        DEFAULT: 'var(--zen-color-primary)',
        fg: 'var(--zen-color-primary-fg)',
        soft: 'var(--zen-color-primary-soft)',
      },
      danger: {
        DEFAULT: 'var(--zen-color-error)',
        fg: 'var(--zen-color-error-fg)',
        soft: 'var(--zen-color-error-soft)',
      },
      success: {
        DEFAULT: 'var(--zen-color-success)',
        fg: 'var(--zen-color-success-fg)',
        soft: 'var(--zen-color-success-soft)',
      },
      warning: {
        DEFAULT: 'var(--zen-color-warning)',
        fg: 'var(--zen-color-warning-fg)',
        soft: 'var(--zen-color-warning-soft)',
      },
    },
    borderRadius: {
      DEFAULT: 'var(--zen-radius-md)',
      sm: 'var(--zen-radius-sm)',
      lg: 'var(--zen-radius-lg)',
    },
  },
});
