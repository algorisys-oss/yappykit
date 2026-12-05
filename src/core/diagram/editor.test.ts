// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { undo } from '@codemirror/commands';
import { createEditor } from './editor';

// jsdom has no layout; CodeMirror's measuring asks for these and copes with nothing.
Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
Range.prototype.getBoundingClientRect = () => new DOMRect();

describe('setText', () => {
  it('is its own undo step, even straight after typing', () => {
    const parent = document.createElement('div');
    document.body.append(parent);
    const editor = createEditor({ parent, text: 'start', label: 'Code', placeholder: '', onChange: () => {}, onSave: () => {} });
    const { view } = editor;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: 'my draft' }, userEvent: 'input.type' });
    // Within CodeMirror's grouping delay, so without isolation both would undo together.
    editor.setText('from a link');
    undo(view);
    expect(view.state.doc.toString()).toBe('my draft');
    editor.destroy();
  });
});
