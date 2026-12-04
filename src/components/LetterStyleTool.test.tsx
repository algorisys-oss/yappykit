import { describe, it, expect, afterEach } from 'vitest';
import { render } from 'solid-js/web';
import LetterStyleTool from './LetterStyleTool';

let dispose: (() => void) | null = null;
afterEach(() => {
  dispose?.();
  document.body.innerHTML = '';
});

function mount(styles: Parameters<typeof LetterStyleTool>[0]['styles']) {
  const root = document.createElement('div');
  document.body.append(root);
  dispose = render(() => <LetterStyleTool id="t" styles={styles} outputLabel="Styled" />, root);
  return root;
}

const type = (root: HTMLElement, value: string) => {
  const input = root.querySelector<HTMLTextAreaElement>('#t-input')!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const output = (root: HTMLElement) => root.querySelector<HTMLTextAreaElement>('#t-output')!.value;

describe('the letter style body', () => {
  it('styles with the first look, and switches when another is picked', () => {
    const root = mount([
      { id: 'bold', label: 'Serif' },
      { id: 'sans-bold', label: 'Sans' },
    ]);
    type(root, 'Hi');
    expect(output(root)).toBe('𝐇𝐢');
    const sans = [...root.querySelectorAll<HTMLButtonElement>('[role="radio"]')].find((b) => b.textContent === 'Sans')!;
    sans.click();
    expect(output(root)).toBe('𝗛𝗶');
  });

  it('shows no picker when the page has one look', () => {
    const root = mount([{ id: 'small-caps', label: 'Small caps' }]);
    type(root, 'Hi');
    expect(root.querySelector('[role="radiogroup"]')).toBeNull();
    expect(output(root)).toBe('ʜɪ');
  });

  it('warns about screen readers and boxes', () => {
    const root = mount([{ id: 'bold', label: 'Serif' }]);
    expect(root.textContent).toContain('Screen readers read them badly or skip them');
    expect(root.textContent).toContain('empty boxes');
  });
});
