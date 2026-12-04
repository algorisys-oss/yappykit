import { describe, it, expect } from 'vitest';
import { parseJson, toPlain } from './parse';
import { formatPath } from './path';
import { JsonPathError, queryJsonPath } from './jsonpath';

// The bookstore example from Stefan Goessner's original JSONPath article.
const store = parseJson(`{ "store": {
  "book": [
    { "category": "reference", "author": "Nigel Rees", "title": "Sayings of the Century", "price": 8.95 },
    { "category": "fiction", "author": "Evelyn Waugh", "title": "Sword of Honour", "price": 12.99 },
    { "category": "fiction", "author": "Herman Melville", "title": "Moby Dick", "isbn": "0-553-21311-3", "price": 8.99 },
    { "category": "fiction", "author": "J. R. R. Tolkien", "title": "The Lord of the Rings", "isbn": "0-395-19395-8", "price": 22.99 }
  ],
  "bicycle": { "color": "red", "price": 19.95 }
}, "expensive": 10 }`);

const values = (expr: string) => queryJsonPath(store, expr).map((m) => toPlain(m.value));
const paths = (expr: string) => queryJsonPath(store, expr).map((m) => formatPath(m.path));

describe('queryJsonPath', () => {
  it('$ is the whole document', () => {
    expect(paths('$')).toEqual(['$']);
  });

  it('child names with dots and brackets', () => {
    expect(values('$.store.bicycle.color')).toEqual(['red']);
    expect(values("$['store']['bicycle'][\"color\"]")).toEqual(['red']);
  });

  it('indexes, negative indexes and unions', () => {
    expect(values('$.store.book[0].title')).toEqual(['Sayings of the Century']);
    expect(values('$.store.book[-1].title')).toEqual(['The Lord of the Rings']);
    expect(values('$.store.book[0,2].author')).toEqual(['Nigel Rees', 'Herman Melville']);
    expect(values("$.store.bicycle['color','price']")).toEqual(['red', 19.95]);
  });

  it('slices with start, end and step', () => {
    expect(values('$.store.book[1:3].price')).toEqual([12.99, 8.99]);
    expect(values('$.store.book[:2].price')).toEqual([8.95, 12.99]);
    expect(values('$.store.book[-2:].price')).toEqual([8.99, 22.99]);
    expect(values('$.store.book[::2].price')).toEqual([8.95, 8.99]);
  });

  it('wildcards', () => {
    expect(values('$.store.book[*].author')).toHaveLength(4);
    expect(paths('$.store.*')).toEqual(['$.store.book', '$.store.bicycle']);
  });

  it('recursive descent', () => {
    expect(values('$..author')).toEqual(['Nigel Rees', 'Evelyn Waugh', 'Herman Melville', 'J. R. R. Tolkien']);
    expect(values('$.store..price')).toEqual([8.95, 12.99, 8.99, 22.99, 19.95]);
    expect(values('$..book[2].title')).toEqual(['Moby Dick']);
  });

  it('filters: comparisons, existence, && || and !', () => {
    expect(values('$.store.book[?(@.price < 10)].title')).toEqual(['Sayings of the Century', 'Moby Dick']);
    expect(values('$.store.book[?@.price < 10].title')).toEqual(['Sayings of the Century', 'Moby Dick']);
    expect(values('$..book[?(@.isbn)].title')).toEqual(['Moby Dick', 'The Lord of the Rings']);
    expect(values('$..book[?(!@.isbn)].title')).toEqual(['Sayings of the Century', 'Sword of Honour']);
    expect(values("$..book[?(@.category == 'fiction' && @.price > 20)].title")).toEqual(['The Lord of the Rings']);
    expect(values('$..book[?(@.price == 8.95 || @.price == 22.99)].price')).toEqual([8.95, 22.99]);
    expect(values('$..book[?(@.price > $.expensive)].price')).toEqual([12.99, 22.99]);
    expect(values('$..book[?(@.author != "Nigel Rees")]')).toHaveLength(3);
  });

  it('filters compare only like with like', () => {
    expect(values('$..book[?(@.price == "8.95")]')).toEqual([]);
    expect(values('$..book[?(@.isbn < 1)]')).toEqual([]);
  });

  it('finds nothing without failing when a name is missing', () => {
    expect(values('$.store.car')).toEqual([]);
    expect(values('$.store.book[9]')).toEqual([]);
  });

  it('keeps big numbers in the matched values', () => {
    const doc = parseJson('{"ids":[12345678901234567890]}');
    expect((queryJsonPath(doc, '$.ids[0]')[0]!.value as { raw: string }).raw).toBe('12345678901234567890');
  });

  it('explains an expression it cannot read, with the position', () => {
    expect(() => queryJsonPath(store, 'store.book')).toThrow(JsonPathError);
    expect(() => queryJsonPath(store, 'store.book')).toThrow(/start with \$/);
    expect(() => queryJsonPath(store, '$.store.book[')).toThrow(/position 13/);
    expect(() => queryJsonPath(store, '$..book[?(@.price < 10]')).toThrow(/\)/);
    expect(() => queryJsonPath(store, '$..book[?(length(@.title) > 3)]')).toThrow(/not supported/);
  });
});
