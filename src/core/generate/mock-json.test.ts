import { describe, it, expect } from 'vitest';
import { parseSchema, mockRecords, MockSchemaError, MOCK_TYPES } from './mock-json';

describe('parseSchema', () => {
  it('reads one field per line, with optional arguments', () => {
    expect(parseSchema('id: id\nname: fullName\nage: int(18, 90)\nplan: pick(free, pro, team)')).toEqual([
      { name: 'id', type: 'id', args: [] },
      { name: 'name', type: 'fullName', args: [] },
      { name: 'age', type: 'int', args: ['18', '90'] },
      { name: 'plan', type: 'pick', args: ['free', 'pro', 'team'] },
    ]);
  });

  it('skips blank lines and # comments', () => {
    expect(parseSchema('\n# users\nid: uuid\n\n')).toHaveLength(1);
  });

  it('names the line and the problem', () => {
    expect(() => parseSchema('id: uuid\nname fullName')).toThrow(MockSchemaError);
    expect(() => parseSchema('id: uuid\nname fullName')).toThrow(/Line 2/);
    expect(() => parseSchema('id: uuidd')).toThrow(/Line 1: "uuidd" is not a type/);
    expect(() => parseSchema('a: int\na: bool')).toThrow(/Line 2: "a" is already a field/);
    expect(() => parseSchema('age: int(90, 18)')).toThrow(/Line 1: .*smaller/);
    expect(() => parseSchema('n: int(0, 99999999999)')).toThrow(/too wide/);
    expect(() => parseSchema('plan: pick()')).toThrow(/Line 1: pick needs/);
  });
});

describe('mockRecords', () => {
  const schema = parseSchema(
    'id: id\nuser: uuid\nname: fullName\nemail: email\nage: int(18, 90)\nscore: float(0, 5, 1)\nactive: bool\nplan: pick(free, pro)\njoined: date(2024-01-01, 2024-12-31)\ncity: city',
  );

  it('makes the number of records asked for, every field filled', () => {
    const rows = mockRecords(schema, 25);
    expect(rows).toHaveLength(25);
    for (const r of rows) expect(Object.keys(r)).toEqual(schema.map((f) => f.name));
  });

  it('keeps every value inside the bounds the schema gives', () => {
    const rows = mockRecords(schema, 300);
    rows.forEach((r, i) => {
      expect(r.id).toBe(i + 1);
      expect(r.user).toMatch(/^[0-9a-f-]{36}$/);
      expect(r.age as number).toBeGreaterThanOrEqual(18);
      expect(r.age as number).toBeLessThanOrEqual(90);
      expect(Number.isInteger(r.age)).toBe(true);
      expect(r.score as number).toBeGreaterThanOrEqual(0);
      expect(r.score as number).toBeLessThanOrEqual(5);
      expect(String(r.score)).toMatch(/^\d(\.\d)?$/);
      expect(typeof r.active).toBe('boolean');
      expect(['free', 'pro']).toContain(r.plan);
      expect(r.joined as string >= '2024-01-01' && (r.joined as string) <= '2024-12-31').toBe(true);
    });
  });

  it('only ever uses reserved example domains, so no address can reach a real person', () => {
    for (const r of mockRecords(schema, 200)) expect(r.email).toMatch(/^[a-z]+\.[a-z]+\d*@example\.(com|org|net)$/);
  });

  it('builds the email from the same record’s name when there is one', () => {
    for (const r of mockRecords(schema, 50)) {
      const [first, last] = String(r.name).toLowerCase().split(' ');
      expect(String(r.email).startsWith(`${first}.${last}`)).toBe(true);
    }
  });

  it('caps the count so a typo cannot freeze the page', () => {
    expect(() => mockRecords(schema, 100_000)).toThrow(/10,000/);
  });

  it('documents every type it accepts', () => {
    for (const t of MOCK_TYPES) expect(t.example.length, t.type).toBeGreaterThan(0);
  });
});
