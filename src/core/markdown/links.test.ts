import { describe, it, expect } from 'vitest';
import { linkKind, pickLinks, linksCsv, linkSummary } from './links';

const links = [
  { text: 'docs', url: 'https://a.com/docs', image: false },
  { text: 'logo', url: 'logo.png', image: true },
  { text: 'Install', url: '#install', image: false },
  { text: 'mail', url: 'mailto:a@b.com', image: false },
  { text: 'docs again', url: 'https://a.com/docs', image: false },
];

describe('linkKind', () => {
  it('tells images, section links, email and pages apart', () => {
    expect(links.map(linkKind)).toEqual(['page', 'image', 'section', 'email', 'page']);
  });
});

describe('pickLinks', () => {
  it('keeps the chosen kinds and can drop repeated addresses', () => {
    expect(pickLinks(links, { show: 'links', unique: false }).map((l) => l.url)).toEqual([
      'https://a.com/docs', '#install', 'mailto:a@b.com', 'https://a.com/docs',
    ]);
    expect(pickLinks(links, { show: 'images', unique: false }).map((l) => l.url)).toEqual(['logo.png']);
    expect(pickLinks(links, { show: 'all', unique: true })).toHaveLength(4);
  });
});

describe('linksCsv', () => {
  it('writes one row per link and quotes what needs it', () => {
    expect(linksCsv([{ text: 'a, "b"', url: 'x.com', image: false }, links[1]!])).toBe(
      'text,url,kind\r\n"a, ""b""",x.com,page\r\nlogo,logo.png,image\r\n',
    );
  });

  it('defuses cells a spreadsheet would run as a formula', () => {
    expect(linksCsv([{ text: '=HYPERLINK("x")', url: 'y', image: false }])).toContain(`"'=HYPERLINK(""x"")"`);
  });
});

describe('linkSummary', () => {
  it('counts links and images', () => {
    expect(linkSummary(links)).toBe('5 found: 4 links, 1 image.');
    expect(linkSummary([links[0]!])).toBe('1 found: 1 link, 0 images.');
    expect(linkSummary([])).toBe('No links or images found.');
  });
});
