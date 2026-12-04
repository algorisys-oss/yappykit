// The yaml package (eemeli/yaml, ISC) is the one dependency here. A YAML
// parser is too large and too subtle to write well for one tool, and this one
// keeps comments, reports errors with line and column, and has no
// dependencies of its own. Only the YAML Formatter page imports it.
import { parseAllDocuments, visit } from 'yaml';
import { FormatError } from './format-error';

export interface YamlFormatOptions {
  indent?: 2 | 4;
  /** keep: {…} and […] stay inline as written; block: every collection becomes indented lines. */
  flow?: 'keep' | 'block';
}

export function formatYaml(text: string, opts: YamlFormatOptions = {}): { text: string; documents: number } {
  if (!text.trim()) return { text: '', documents: 0 };
  const docs = parseAllDocuments(text);
  if (!Array.isArray(docs)) return { text: '', documents: 0 };
  for (const doc of docs) {
    const err = doc.errors[0];
    if (err) {
      const message = err.message.split(/ at line \d+, column \d+/)[0]!.split('\n')[0]!;
      throw new FormatError(message, err.linePos?.[0].line ?? null, err.linePos?.[0].col ?? null);
    }
  }
  if (opts.flow === 'block') {
    for (const doc of docs) {
      visit(doc, {
        Collection(_, node) {
          node.flow = false;
        },
      });
    }
  }
  return {
    text: docs.map((d) => d.toString({ indent: opts.indent ?? 2, lineWidth: 0 })).join(''),
    documents: docs.length,
  };
}
