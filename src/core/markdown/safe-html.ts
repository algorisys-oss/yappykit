/**
 * Rendered Markdown made safe to put in the page.
 *
 * DOMPurify removes anything that can run (scripts, on* handlers,
 * javascript: links), as in renderMarkdown, and also drops style sheets and
 * forms, which cannot run code but can restyle or post from this page. On top
 * of that, anything that would load from the web is held back until the visitor
 * asks for it: an image in a pasted README is often a tracking pixel or a
 * badge from a third-party server, and showing it tells that server someone
 * opened the document. Images inside the text (data: and blob: addresses)
 * load nothing, so they are always shown.
 */
import DOMPurify from 'dompurify';

/** Attributes that make the browser fetch something on its own, without a click. */
const LOADS = ['src', 'srcset', 'poster', 'background', 'href', 'xlink:href'];
/** Elements whose href is a link to click, not something fetched. */
const CLICKED = new Set(['a', 'area']);
const LOCAL = /^\s*(?:data|blob):/i;

export function safeHtml(raw: string, opts: { webImages: boolean }): { html: string; held: number } {
  // A <style> would restyle this whole page, and a form could post what the visitor types to anywhere.
  const clean = DOMPurify.sanitize(raw, { FORBID_TAGS: ['style', 'form'], FORBID_ATTR: ['action', 'formaction'] });
  if (opts.webImages) return { html: clean, held: 0 };

  const doc = new DOMParser().parseFromString(`<body>${clean}</body>`, 'text/html');
  let held = 0;
  for (const el of Array.from(doc.body.querySelectorAll('*'))) {
    let holding = false;
    for (const name of LOADS) {
      const value = el.getAttribute(name);
      if (value === null || LOCAL.test(value)) continue;
      if (name === 'href' && CLICKED.has(el.localName)) continue;
      el.removeAttribute(name);
      holding = true;
    }
    const style = el.getAttribute('style');
    if (style && /url\s*\(/i.test(style)) {
      el.removeAttribute('style');
      holding = true;
    }
    if (holding) held++;
  }
  return { html: held ? doc.body.innerHTML : clean, held };
}
