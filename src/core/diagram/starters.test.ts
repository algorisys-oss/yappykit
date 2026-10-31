// @vitest-environment jsdom
import { describe, it, expect, beforeAll } from 'vitest';
import mermaid from 'mermaid';
import { STARTERS, STARTER_IDS, holdsOwnWork } from './starters';

beforeAll(() => {
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' });
});

describe('starters', () => {
  it('has one for every id', () => {
    expect(Object.keys(STARTERS).sort()).toEqual([...STARTER_IDS].sort());
  });

  it.each(STARTER_IDS)('%s parses', async (id) => {
    await expect(mermaid.parse(STARTERS[id])).resolves.toBeTruthy();
  });
});

describe('holdsOwnWork', () => {
  it('is false for an empty or blank editor', () => {
    expect(holdsOwnWork('')).toBe(false);
    expect(holdsOwnWork('  \n\t')).toBe(false);
  });

  it('is false for an untouched example, even with its trailing newline trimmed', () => {
    for (const id of STARTER_IDS) {
      expect(holdsOwnWork(STARTERS[id])).toBe(false);
      expect(holdsOwnWork(STARTERS[id].trim())).toBe(false);
    }
  });

  it('is true for pasted code', () => {
    expect(holdsOwnWork('flowchart LR\n  web --> api --> db')).toBe(true);
  });

  it('is true for an example the user has edited', () => {
    expect(holdsOwnWork(STARTERS.flowchart.replace('Order placed', 'Signed up'))).toBe(true);
  });
});
