/**
 * Dark mode for any website, as a bookmarklet.
 *
 * The page is inverted with a CSS filter on the root element, so its white
 * becomes dark and its dark text becomes light, with hue-rotate(180deg) putting
 * the colours back on the right side of the wheel. Pictures get the inverse
 * filter so the two cancel and photos keep their own colours.
 */

export type DarkLevel = 'dim' | 'dark' | 'night';

export const DARK_LEVELS: ReadonlyArray<{ value: DarkLevel; label: string }> = [
  { value: 'dim', label: 'Dim' },
  { value: 'dark', label: 'Dark' },
  { value: 'night', label: 'Night' },
];

/**
 * How far each level inverts. invert(p) maps white to 1 - p, so Dim leaves a
 * charcoal background and Night a black one. Night also dims and warms the
 * whole screen, pictures included, for reading in a dark room.
 */
const LEVELS: Record<DarkLevel, { invert: number; tint: string }> = {
  dim: { invert: 0.85, tint: '' },
  dark: { invert: 0.92, tint: '' },
  night: { invert: 1, tint: ' brightness(0.85) sepia(0.2)' },
};

/** Elements that show pictures. picture is left out: its img is matched, and matching both would invert twice. */
const MEDIA = 'img,video,canvas,iframe,embed,object,svg image';

export function pageFilter(level: DarkLevel): string {
  const { invert, tint } = LEVELS[level];
  return `invert(${invert}) hue-rotate(180deg)${tint}`;
}

/**
 * The inverse of the page's invert(p) and hue-rotate. hue-rotate(180deg) is its
 * own inverse. invert(p) maps v to p + v(1 - 2p), which invert(1) followed by
 * contrast(1 / (2p - 1)) undoes exactly. Greys and soft colours round-trip.
 * Pixels darker than 1 - p or lighter than p clip, and so do strongly saturated
 * colours: hue-rotate(180deg) pushes them out of range and every filter
 * function clamps, so they come back muted. No filter chain avoids that.
 */
export function mediaFilter(level: DarkLevel): string {
  const { invert } = LEVELS[level];
  const undo = invert === 1 ? 'invert(1)' : `invert(1) contrast(${+(1 / (2 * invert - 1)).toFixed(4)})`;
  return `hue-rotate(180deg) ${undo}`;
}

export function darkCss(level: DarkLevel, keepPictures: boolean): string {
  const page = `html{filter:${pageFilter(level)}!important}`;
  return keepPictures ? `${page}${MEDIA}{filter:${mediaFilter(level)}!important}` : page;
}

/**
 * The bookmarklet URL. It adds the style as a constructed stylesheet, which a
 * site's style-src policy does not block the way it blocks an inserted <style>.
 * Clicking it again finds the sheet it left on the document and removes it.
 *
 * When the root has no background, the white behind the page is the browser's
 * canvas, which the filter does not reach. The body's colour, or white, is put
 * on the root so there is something to invert.
 */
export function bookmarklet(level: DarkLevel, keepPictures: boolean): string {
  const code =
    `(()=>{const d=document,k='__yappykitDark',o=d[k];` +
    `if(o){d.adoptedStyleSheets=d.adoptedStyleSheets.filter(s=>s!==o);d[k]=null;return}` +
    `const g=e=>e?getComputedStyle(e).backgroundColor:'',n=c=>!c||/^transparent$|, 0\\)$/.test(c),` +
    `r=g(d.documentElement),b=g(d.body),s=new CSSStyleSheet();` +
    `s.replaceSync(${JSON.stringify(darkCss(level, keepPictures))}+(n(r)?'html{background-color:'+(n(b)?'#fff':b)+'}':''));` +
    `d.adoptedStyleSheets=[...d.adoptedStyleSheets,s];d[k]=s})()`;
  return `javascript:${encodeURIComponent(code)}`;
}
