import { describe, it, expect } from 'vitest';
import { MIME_TYPES, lookupMime, mimeEntries } from './mime';
import { searchReference } from './search';

describe('the MIME table', () => {
  it('lists each type once and each extension once', () => {
    const mimes = MIME_TYPES.map((t) => t.mime);
    expect(new Set(mimes).size).toBe(mimes.length);
    const exts = MIME_TYPES.flatMap((t) => t.exts);
    expect(new Set(exts).size).toBe(exts.length);
    expect(exts.length).toBeGreaterThanOrEqual(140);
  });

  it('writes types as type/subtype, lower case, and extensions with no dot', () => {
    for (const t of MIME_TYPES) {
      expect(t.mime).toMatch(/^(application|audio|font|image|message|model|text|video)\/[a-z0-9.+-]+$/i);
      for (const e of t.exts) expect(e).toMatch(/^[a-z0-9]+$/);
    }
  });
});

describe('looking up a type', () => {
  it('from an extension, with or without the dot, in any case', () => {
    for (const q of ['webp', '.webp', '.WEBP', ' webp ']) expect(lookupMime(q)).toMatchObject({ type: { mime: 'image/webp' } });
  });

  it('from a file name or path, by its last extension', () => {
    expect(lookupMime('C:\\Photos\\holiday.final.JPG').type.mime).toBe('image/jpeg');
    expect(lookupMime('/srv/app/report.docx').type.mime).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
  });

  it('knows .tar.gz is a gzip of a tar', () => {
    expect(lookupMime('backup.tar.gz')).toMatchObject({ type: { mime: 'application/gzip' }, note: expect.stringMatching(/tar/) });
  });

  it('from a MIME type, ignoring parameters such as charset', () => {
    expect(lookupMime('text/html; charset=utf-8').type.exts).toEqual(['html', 'htm']);
    expect(lookupMime('IMAGE/PNG').type.exts).toEqual(['png']);
  });

  it('from an older or unofficial name, and says what is current', () => {
    const r = lookupMime('application/javascript');
    expect(r.type.mime).toBe('text/javascript');
    expect(r.note).toMatch(/older or unofficial name\. The current one is text\/javascript/);
    expect(lookupMime('application/x-zip-compressed').type.mime).toBe('application/zip');
  });

  it('explains what it does not know', () => {
    expect(() => lookupMime('.qqq')).toThrow(/No type is listed for "\.qqq".*application\/octet-stream/);
    expect(() => lookupMime('image/x-foo')).toThrow(/"image\/x-foo" is not in this table/);
    expect(lookupMime('photos/cat.jpg').type.mime).toBe('image/jpeg');
    expect(() => lookupMime('')).toThrow(/Type a file name/);
  });
});

describe('searching the table', () => {
  const entries = mimeEntries();
  it('finds a type by ".webp", "webp" or "image/webp"', () => {
    for (const q of ['.webp', 'webp', 'image/webp']) expect(searchReference(entries, q)[0]!.code).toBe('image/webp');
  });
  it('finds the old names too', () => {
    expect(searchReference(entries, 'application/x-javascript').map((e) => e.code)).toContain('text/javascript');
  });
});
