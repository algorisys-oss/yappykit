import { describe, it, expect, afterEach } from 'vitest';
import { render } from 'solid-js/web';
import UnitConvertTool from './UnitConvertTool';

let dispose: (() => void) | null = null;
afterEach(() => {
  dispose?.();
  document.body.innerHTML = '';
});

function mount(quantities: Parameters<typeof UnitConvertTool>[0]['quantities'], initial: string) {
  const root = document.createElement('div');
  document.body.append(root);
  dispose = render(() => <UnitConvertTool id="t" quantities={quantities} initial={initial} />, root);
  return root;
}

const type = (root: HTMLElement, value: string) => {
  const input = root.querySelector<HTMLInputElement>('#t-value')!;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const pick = (root: HTMLElement, id: string, value: string) => {
  const select = root.querySelector<HTMLSelectElement>(`#${id}`)!;
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
};

describe('the unit converter body', () => {
  it('shows the amount in every unit of its kind, grouped', () => {
    const root = mount(['length'], '5 km');
    const text = root.textContent!;
    expect(text).toContain('Mile (mi)');
    expect(text).toContain('3.106855961');
    expect(text).toContain('Imperial and US');
    expect(root.querySelector<HTMLSelectElement>('#t-unit')!.value).toBe('km');
  });

  it('drops a typed unit when a unit is picked from the list', () => {
    const root = mount(['length'], '6 ft');
    pick(root, 't-unit', 'in');
    expect(root.querySelector<HTMLInputElement>('#t-value')!.value).toBe('6');
    expect(root.textContent).toContain('15.24');
  });

  it('switches the measure from a typed unit, and the lists follow', () => {
    const root = mount(['length', 'mass', 'temperature'], '1');
    type(root, '70 kg');
    expect(root.querySelector<HTMLSelectElement>('#t-kind')!.value).toBe('mass');
    expect(root.querySelector<HTMLSelectElement>('#t-unit')!.value).toBe('kg');
    expect(root.textContent).toContain('154.3235835');
    pick(root, 't-kind', 'temperature');
    expect(root.querySelector<HTMLSelectElement>('#t-unit')!.value).toBe('c');
    expect(root.textContent).toContain('158'); // 70 °C in °F
  });

  it('shows the reason instead of results for input it cannot convert', () => {
    const root = mount(['temperature'], '-500 c');
    expect(root.querySelector('[role=alert]')!.textContent).toMatch(/absolute zero/);
  });
});
