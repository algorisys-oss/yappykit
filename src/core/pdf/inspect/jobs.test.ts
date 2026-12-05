import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { handle, ENCRYPTED, UNREADABLE } from './jobs';

const fixture = () => new Uint8Array(readFileSync(resolve(__dirname, '../../../../tests/e2e/fixtures/sample-4p.pdf')));

describe('inspector jobs', () => {
  it('turns refusals into tokens that survive the worker boundary', async () => {
    await expect(handle({ job: 'inspect', bytes: new Uint8Array([1, 2, 3]) })).rejects.toThrow(UNREADABLE);
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.context.trailerInfo.Encrypt = doc.context.register(doc.context.obj({ Filter: 'Standard' }));
    await expect(handle({ job: 'strip', bytes: await doc.save() })).rejects.toThrow(ENCRYPTED);
  });

  it('counts pages, a locked file included', async () => {
    expect(await handle({ job: 'count', bytes: fixture() })).toEqual({ job: 'count', pages: 4, encrypted: false });
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.context.trailerInfo.Encrypt = doc.context.register(doc.context.obj({ Filter: 'Standard' }));
    expect(await handle({ job: 'count', bytes: await doc.save() })).toEqual({ job: 'count', pages: 1, encrypted: true });
  });

  it('reports the file before and after stripping', async () => {
    const r = await handle({ job: 'strip', bytes: fixture() });
    if (r.job !== 'strip') throw new Error('wrong job');
    expect(r.before.info).toHaveLength(6);
    expect(r.after.info).toEqual([]);
    expect(r.after.pageCount).toBe(4);
  });
});
