// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { pickedFromFiles, walkEntries, type EntryLike } from './folder-drop';

const file = (name: string, size = 1): EntryLike => ({
  isFile: true,
  isDirectory: false,
  name,
  file: (ok) => ok(new File([new Uint8Array(size)], name)),
});

/** A directory whose reader hands entries over `batch` at a time, as Chrome does with 100. */
const dir = (name: string, children: EntryLike[], batch = 2): EntryLike => ({
  isFile: false,
  isDirectory: true,
  name,
  createReader: () => {
    let at = 0;
    return {
      readEntries: (ok) => {
        const out = children.slice(at, at + batch);
        at += batch;
        setTimeout(() => ok(out), 0);
      },
    };
  },
});

describe('walkEntries', () => {
  it('reads every batch of every folder and keeps the paths', async () => {
    const tree = dir('trip', [file('a.jpg'), file('b.jpg'), file('c.jpg'), dir('docs', [file('n.txt', 5)])]);
    const r = await walkEntries([tree, file('loose.png')]);
    expect(r.picked.map((p) => p.path).sort()).toEqual(['loose.png', 'trip/a.jpg', 'trip/b.jpg', 'trip/c.jpg', 'trip/docs/n.txt']);
    expect(r.picked.find((p) => p.path === 'trip/docs/n.txt')!.file.size).toBe(5);
    expect(r.truncated).toBe(false);
    expect(r.unreadable).toBe(0);
  });

  it('stops at the limit and says so', async () => {
    const r = await walkEntries([dir('d', [file('1'), file('2'), file('3')])], 2);
    expect(r.picked.length).toBe(2);
    expect(r.truncated).toBe(true);
  });

  it('counts files the browser refuses to open instead of failing', async () => {
    const locked: EntryLike = { isFile: true, isDirectory: false, name: 'locked', file: (_ok, fail) => fail(new Error('denied')) };
    const r = await walkEntries([dir('d', [locked, file('ok')])]);
    expect(r.picked.map((p) => p.path)).toEqual(['d/ok']);
    expect(r.unreadable).toBe(1);
  });
});

describe('pickedFromFiles', () => {
  it('uses the folder-relative path a folder picker gives, else the name', () => {
    const inFolder = new File(['x'], 'a.jpg');
    Object.defineProperty(inFolder, 'webkitRelativePath', { value: 'trip/a.jpg' });
    expect(pickedFromFiles([inFolder, new File(['y'], 'b.txt')]).map((p) => p.path)).toEqual(['trip/a.jpg', 'b.txt']);
  });
});
