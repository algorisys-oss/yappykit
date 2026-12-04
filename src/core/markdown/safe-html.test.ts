import { describe, it, expect } from 'vitest';
import { safeHtml } from './safe-html';

describe('safeHtml', () => {
  it('removes scripts, handlers and javascript: links', () => {
    const { html } = safeHtml('<p>a</p><script>alert(1)</script><img src="data:image/png;base64,AA" onerror="x()"><a href="javascript:x()">l</a>', { webImages: true });
    expect(html).not.toMatch(/<script|onerror|javascript:/i);
    expect(html).toContain('<p>a</p>');
  });

  it('drops style sheets and forms, which could restyle or post from this page', () => {
    const { html } = safeHtml('<p>a</p><style>body{display:none}</style><form action="https://e.com"><input name="q"></form>', { webImages: true });
    expect(html).not.toMatch(/<style|<form|e\.com/);
    expect(html).toContain('<p>a</p>');
  });

  it('holds back anything that would load from the web until allowed', () => {
    const raw =
      '<img src="https://t.example/p.gif" alt="badge"><img src="data:image/png;base64,AA">' +
      '<p style="background:url(https://t.example/b.png)">x</p><video poster="https://t.example/v.jpg"></video>' +
      '<svg><image href="https://t.example/s.png"></image></svg><a href="https://t.example/page">link</a>';
    const held = safeHtml(raw, { webImages: false });
    expect(held.held).toBe(4);
    expect(held.html).toContain('<a>link</a>'.replace('<a>', '<a href="https://t.example/page">'));
    expect(held.html.replace('https://t.example/page', '')).not.toContain('t.example');
    expect(held.html).toContain('alt="badge"');
    expect(held.html).toContain('src="data:image/png;base64,AA"');

    const shown = safeHtml(raw, { webImages: true });
    expect(shown.held).toBe(0);
    expect(shown.html).toContain('src="https://t.example/p.gif"');
  });

  it('counts nothing when there is nothing to hold', () => {
    expect(safeHtml('<p>plain</p>', { webImages: false })).toEqual({ html: '<p>plain</p>', held: 0 });
  });
});
