import { describe, it, expect } from 'vitest';
import { sqlInClause, parseValues } from './sql-in';

describe('parseValues', () => {
  it('reads one value per line, or a comma list on one line', () => {
    expect(parseValues('a\nb\r\n\n c \n')).toEqual(['a', 'b', 'c']);
    expect(parseValues('1, 2,3')).toEqual(['1', '2', '3']);
    expect(parseValues('x\ty')).toEqual(['x', 'y']);
  });
});

describe('sqlInClause', () => {
  it('leaves numbers bare and quotes everything else, doubling quotes inside', () => {
    expect(sqlInClause('1\n2\n3')).toBe('IN (1, 2, 3)');
    expect(sqlInClause("apple\nO'Brien\n42")).toBe("IN ('apple', 'O''Brien', '42')");
  });

  it('can force quotes on numbers, which a text column needs to use its index', () => {
    expect(sqlInClause('1\n2', { quote: 'always' })).toBe("IN ('1', '2')");
  });

  it('drops duplicates on request, keeping the first', () => {
    expect(sqlInClause('b\na\nb', { dedupe: true })).toBe("IN ('b', 'a')");
  });

  it('writes the column, and splits long lists for Oracle’s 1,000 limit', () => {
    expect(sqlInClause('1\n2', { column: 'id' })).toBe('id IN (1, 2)');
    const many = Array.from({ length: 2500 }, (_, i) => String(i + 1)).join('\n');
    const out = sqlInClause(many, { column: 'id', chunk: 1000 });
    expect(out.startsWith('(id IN (1, 2,')).toBe(true);
    expect(out.split(' OR ')).toHaveLength(3);
    expect(out).toContain('1000)\n OR id IN (1001,');
    expect(out.endsWith('2500))')).toBe(true);
  });

  it('returns nothing for no values', () => {
    expect(sqlInClause('\n \n')).toBe('');
  });
});
