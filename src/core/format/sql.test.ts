import { describe, it, expect } from 'vitest';
import { formatSql, minifySql, tokenizeSql } from './sql';

describe('tokenizeSql', () => {
  it('keeps strings, quoted names and comments whole', () => {
    const t = tokenizeSql(`SELECT 'it''s -- not a comment', "my col", [x y], \`z\` -- real\nFROM t /* b */`);
    expect(t.filter((x) => x.type !== 'ws').map((x) => x.text)).toEqual([
      'SELECT', "'it''s -- not a comment'", ',', '"my col"', ',', '[x y]', ',', '`z`', '-- real', 'FROM', 't', '/* b */',
    ]);
  });

  it('reads PostgreSQL dollar quoting and casts', () => {
    const t = tokenizeSql('SELECT $$a;b$$, x::int');
    expect(t.filter((x) => x.type !== 'ws').map((x) => x.text)).toEqual(['SELECT', '$$a;b$$', ',', 'x', '::', 'int']);
  });
});

describe('formatSql', () => {
  it('puts each clause on its own line and each column on its own line', () => {
    expect(formatSql('select id, name from users where active = 1 and age > 18 order by name')).toBe(
      ['SELECT', '  id,', '  name', 'FROM', '  users', 'WHERE', '  active = 1', '  AND age > 18', 'ORDER BY', '  name'].join('\n'),
    );
  });

  it('keeps joins with their ON condition and function calls on one line', () => {
    expect(
      formatSql('select u.id, count(o.id) as n from users u left join orders o on o.user_id = u.id group by u.id having count(o.id) > 2'),
    ).toBe(
      [
        'SELECT',
        '  u.id,',
        '  COUNT(o.id) AS n',
        'FROM',
        '  users u',
        '  LEFT JOIN orders o ON o.user_id = u.id',
        'GROUP BY',
        '  u.id',
        'HAVING',
        '  COUNT(o.id) > 2',
      ].join('\n'),
    );
  });

  it('indents a subquery inside its brackets, and keeps an IN list inline', () => {
    expect(formatSql("select * from t where id in (select id from u where x in ('a','b'))")).toBe(
      [
        'SELECT',
        '  *',
        'FROM',
        '  t',
        'WHERE',
        '  id IN (',
        '    SELECT',
        '      id',
        '    FROM',
        '      u',
        '    WHERE',
        "      x IN ('a', 'b')",
        '  )',
      ].join('\n'),
    );
  });

  it('separates statements, keeps comments and never changes strings', () => {
    expect(formatSql("-- first\nupdate t set a = 'Select From', b = 2 where id = 1; delete from t where id = 2;")).toBe(
      ['-- first', 'UPDATE', '  t', 'SET', "  a = 'Select From',", '  b = 2', 'WHERE', '  id = 1;', '', 'DELETE FROM', '  t', 'WHERE', '  id = 2;'].join('\n'),
    );
  });

  it('writes INSERT values and CASE expressions readably', () => {
    expect(formatSql("insert into t (a, b) values (1, 'x'), (2, 'y')")).toBe(
      ['INSERT INTO', '  t (a, b)', 'VALUES', "  (1, 'x'),", "  (2, 'y')"].join('\n'),
    );
    expect(formatSql("select case when a > 1 then 'big' else 'small' end as size from t")).toBe(
      ['SELECT', '  CASE', "    WHEN a > 1 THEN 'big'", "    ELSE 'small'", '  END AS size', 'FROM', '  t'].join('\n'),
    );
  });

  it('can leave keyword case alone or lower it', () => {
    expect(formatSql('Select a From t', { keywordCase: 'preserve' })).toBe('Select\n  a\nFrom\n  t');
    expect(formatSql('SELECT a FROM t', { keywordCase: 'lower' })).toBe('select\n  a\nfrom\n  t');
  });

  it('writes UNION between its two queries', () => {
    expect(formatSql('select a from t union all select a from u')).toBe(
      ['SELECT', '  a', 'FROM', '  t', 'UNION ALL', 'SELECT', '  a', 'FROM', '  u'].join('\n'),
    );
  });
});

describe('minifySql', () => {
  it('puts the query on one line and drops comments, but not optimizer hints', () => {
    expect(minifySql('SELECT /*+ INDEX(t i) */ a ,  b -- note\nFROM   t\n/* gone */ WHERE ( a = 1 ) ;')).toBe(
      'SELECT /*+ INDEX(t i) */ a,b FROM t WHERE (a = 1);',
    );
  });

  it('keeps a space where removing it would start a comment or merge words', () => {
    expect(minifySql('SELECT a - -1, b / *c FROM t')).toBe('SELECT a - -1,b / *c FROM t');
    expect(minifySql("SELECT 'a  b'  ,  x")).toBe("SELECT 'a  b',x");
  });
});
