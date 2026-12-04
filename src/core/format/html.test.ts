import { describe, it, expect } from 'vitest';
import { minifyHtml, formatHtml } from './html';

const page = `<!DOCTYPE html>
<html>
  <head>
    <title> Hi   there </title>
    <style>
      a { color : red; }
    </style>
  </head>
  <body>
    <!-- a note -->
    <p>
      Hello   <b>big</b>   world
    </p>
    <ul>
      <li>One</li>
      <li>Two</li>
    </ul>
    <span>a</span> <span>b</span>
    <pre>
  keep   this
    as is</pre>
  </body>
</html>
`;

describe('minifyHtml', () => {
  it('removes comments and the whitespace between blocks, and keeps the spaces that show', () => {
    expect(minifyHtml(page)).toBe(
      '<!DOCTYPE html><html><head><title>Hi there</title><style>a{color:red}</style></head><body>' +
        '<p>Hello <b>big</b> world</p><ul><li>One</li><li>Two</li></ul><span>a</span> <span>b</span>' +
        '<pre>\n  keep   this\n    as is</pre></body></html>',
    );
  });

  it('tidies the space inside tags without touching attribute values', () => {
    expect(minifyHtml('<a   href="x  y"\n   class=\'c d\'  >go</a>')).toBe('<a href="x  y" class=\'c d\'>go</a>');
  });

  it('keeps conditional comments and textarea content', () => {
    expect(minifyHtml('<!--[if IE]><p>old</p><![endif]-->\n<textarea>\n  a  b\n</textarea>')).toBe(
      '<!--[if IE]><p>old</p><![endif]--><textarea>\n  a  b\n</textarea>',
    );
  });

  it('leaves script content alone apart from trimming it', () => {
    expect(minifyHtml('<script>\n  if (a < b) { x("</p>") }\n</script>')).toBe('<script>if (a < b) { x("</p>") }</script>');
  });
});

describe('formatHtml', () => {
  it('indents blocks, keeps inline content on one line and leaves pre alone', () => {
    const squashed =
      '<!DOCTYPE html><html><head><title>Hi</title><style>a{b:c}</style></head><body><div class="x">' +
      '<p>Hello <b>big</b> world</p><ul><li>One<li>Two</ul><img src="a.png"><br></div>' +
      '<pre>  keep\n    this</pre><!-- c --></body></html>';
    expect(formatHtml(squashed)).toBe(
      [
        '<!DOCTYPE html>',
        '<html>',
        '  <head>',
        '    <title>Hi</title>',
        '    <style>',
        '      a{b:c}',
        '    </style>',
        '  </head>',
        '  <body>',
        '    <div class="x">',
        '      <p>Hello <b>big</b> world</p>',
        '      <ul>',
        '        <li>One</li>',
        '        <li>Two</li>',
        '      </ul>',
        '      <img src="a.png"><br>',
        '    </div>',
        '    <pre>  keep',
        '    this</pre>',
        '    <!-- c -->',
        '  </body>',
        '</html>',
      ].join('\n'),
    );
  });

  it('honours the indent option', () => {
    expect(formatHtml('<div><p>x</p></div>', { indent: '\t' })).toBe('<div>\n\t<p>x</p>\n</div>');
  });

  it('puts long inline content on its own line inside the block', () => {
    const long = 'word '.repeat(30).trim();
    expect(formatHtml(`<p>${long}</p>`)).toBe(`<p>\n  ${long}\n</p>`);
  });

  it('re-indents script content as a block', () => {
    expect(formatHtml('<div><script>\n    let a = 1;\n      if (a) go();\n</script></div>')).toBe(
      '<div>\n  <script>\n    let a = 1;\n      if (a) go();\n  </script>\n</div>',
    );
  });

  it('keeps a stray closing tag rather than dropping it', () => {
    expect(formatHtml('<div>a</span></div>')).toBe('<div>a</span></div>');
  });
});
