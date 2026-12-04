import { describe, it, expect } from 'vitest';
import { parseJson } from './parse';
import { generateSchema } from './schema';

const schema = (text: string, opts?: Parameters<typeof generateSchema>[1]) => generateSchema(parseJson(text), opts);

describe('generateSchema', () => {
  it('describes an object with typed, required properties', () => {
    expect(schema('{"id": 7, "name": "Ada", "score": 9.5, "admin": false, "boss": null}')).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        score: { type: 'number' },
        admin: { type: 'boolean' },
        boss: { type: 'null' },
      },
      required: ['id', 'name', 'score', 'admin', 'boss'],
    });
  });

  it('merges every item of an array: missing keys become optional, mixed types a list', () => {
    const s = schema('[{"id": 1, "tag": "a"}, {"id": 2.5, "tag": null, "extra": true}]');
    expect(s).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'number' },
          tag: { type: ['string', 'null'] },
          extra: { type: 'boolean' },
        },
        required: ['id', 'tag'],
      },
    });
  });

  it('leaves items out for an empty array', () => {
    expect(schema('{"list": []}').properties).toEqual({ list: { type: 'array' } });
  });

  it('detects common string formats, and can be told not to', () => {
    const text = '{"at": "2026-12-04T10:00:00Z", "day": "2026-12-04", "mail": "a@b.co", "site": "https://x.io/a", "id": "3f2504e0-4f89-11d3-9a0c-0305e82c3301", "plain": "hi"}';
    expect(schema(text).properties).toEqual({
      at: { type: 'string', format: 'date-time' },
      day: { type: 'string', format: 'date' },
      mail: { type: 'string', format: 'email' },
      site: { type: 'string', format: 'uri' },
      id: { type: 'string', format: 'uuid' },
      plain: { type: 'string' },
    });
    expect(schema('{"day": "2026-12-04"}', { formats: false }).properties).toEqual({ day: { type: 'string' } });
  });

  it('drops a format the samples disagree on', () => {
    expect(schema('["2026-12-04", "soon"]').items).toEqual({ type: 'string' });
  });

  it('treats a big integer as an integer', () => {
    expect(schema('[12345678901234567890]').items).toEqual({ type: 'integer' });
  });
});
