import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render } from 'solid-js/web';
import BusinessDocTool, { type DocKind } from './BusinessDocTool';
import { PROFILE_KEY } from '@core/business-doc/profile';

const KIND: DocKind = {
  id: 't',
  title: 'Invoice',
  numberLabel: 'Invoice number',
  numberDefault: 'INV-001',
  issueLabel: 'Invoice date',
  sellerLabel: 'From',
  buyerLabel: 'Bill to',
  dates: [{ key: 'due', label: 'Due date', days: 30 }],
  totalLabel: 'Amount due',
  payment: true,
};

let dispose: (() => void) | null = null;
beforeEach(() => localStorage.clear());
afterEach(() => {
  dispose?.();
  document.body.innerHTML = '';
  localStorage.clear();
});

function mount(kind: DocKind = KIND) {
  const root = document.createElement('div');
  document.body.append(root);
  dispose = render(() => <BusinessDocTool kind={kind} />, root);
  return root;
}

const field = (root: HTMLElement, label: string) => {
  const el = [...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select')].find(
    (e) => e.getAttribute('aria-label') === label || (e.id && root.querySelector(`label[for="${e.id}"]`)?.textContent === label),
  );
  if (!el) throw new Error(`no field labelled ${label}`);
  return el;
};
const type = (root: HTMLElement, label: string, value: string) => {
  const el = field(root, label);
  el.value = value;
  el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
};
const button = (root: HTMLElement, name: string) =>
  [...root.querySelectorAll('button')].find((b) => b.textContent?.trim() === name || b.getAttribute('aria-label') === name)!;
const sheet = (root: HTMLElement) => root.querySelector('#t-sheet')!.textContent ?? '';

describe('the business document body', () => {
  it('shows the line and the totals in the preview as the visitor types', () => {
    const root = mount();
    type(root, 'Currency', 'GBP');
    type(root, 'Item 1 description', 'Design work');
    type(root, 'Item 1 quantity', '3');
    type(root, 'Item 1 unit price', '120');
    type(root, 'Item 1 tax rate (%)', '20');
    const text = sheet(root);
    expect(text).toContain('Design work');
    expect(text).toContain('£360.00');
    expect(text).toContain('£72.00');
    expect(text).toContain('£432.00');
    expect(text).toContain('Amount due');
    expect(text).toContain('INV-001');
  });

  it('adds and removes line items', () => {
    const root = mount();
    button(root, 'Add item').click();
    expect(() => field(root, 'Item 2 description')).not.toThrow();
    button(root, 'Remove item 2').click();
    expect(() => field(root, 'Item 2 description')).toThrow();
  });

  it('names the bad field and blocks the download', () => {
    const root = mount();
    type(root, 'Item 1 description', 'Work');
    type(root, 'Item 1 quantity', 'two');
    expect(root.querySelector('[role="alert"]')?.textContent).toMatch(/Item 1 quantity/);
    expect(button(root, 'Download PDF').disabled).toBe(true);
  });

  it('warns about characters the PDF cannot print, and about the currency symbol', () => {
    const root = mount();
    type(root, 'Customer name', 'Пётр');
    type(root, 'Currency', 'INR');
    const text = root.textContent ?? '';
    expect(text).toMatch(/cannot print these characters/);
    expect(text).toContain('П ё т р');
    expect(text).toMatch(/INR in place of ₹/);
  });

  it('stores the sender details only when asked, and forgets them', () => {
    const root = mount();
    type(root, 'Your business name', 'Ana Studio');
    expect(localStorage.getItem(PROFILE_KEY)).toBeNull();
    const box = field(root, 'Remember my details on this device') as HTMLInputElement;
    box.click();
    expect(JSON.parse(localStorage.getItem(PROFILE_KEY)!).name).toBe('Ana Studio');
    type(root, 'Customer name', 'Bo Ltd');
    expect(localStorage.getItem(PROFILE_KEY)).not.toContain('Bo Ltd');
    button(root, 'Forget my details').click();
    expect(localStorage.getItem(PROFILE_KEY)).toBeNull();
    expect(box.checked).toBe(false);
  });

  it('fills the form from remembered details', () => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ v: 1, name: 'Ana Studio', currency: 'EUR', taxLabel: 'VAT' }));
    const root = mount();
    expect(field(root, 'Your business name').value).toBe('Ana Studio');
    expect(field(root, 'Currency').value).toBe('EUR');
    expect((field(root, 'Remember my details on this device') as HTMLInputElement).checked).toBe(true);
  });

  it('shows a kind’s extra fields and notice', () => {
    const root = mount({
      ...KIND,
      extras: [{ key: 'method', label: 'Payment method', options: ['Cash', 'Card'] }],
      notice: 'This is not a tax invoice.',
    });
    type(root, 'Payment method', 'Card');
    expect(sheet(root)).toContain('Card');
    expect(sheet(root)).toContain('This is not a tax invoice.');
  });
  it('names the second party and the footnote the way the kind asks, and keeps the defaults', () => {
    const plain = mount();
    expect(plain.textContent).toContain('Customers and items are never kept.');
    expect(plain.textContent).toContain('What an invoice must show differs by country');
    dispose?.();
    document.body.innerHTML = '';
    const root = mount({ ...KIND, buyerGroup: 'Supplier', footNote: 'Check the order before you send it.' });
    expect([...root.querySelectorAll('legend')].map((l) => l.textContent)).toContain('Supplier');
    type(root, 'Supplier name', 'Northern Wholesale');
    expect(() => field(root, 'Supplier address and details')).not.toThrow();
    expect(() => field(root, 'Customer name')).toThrow();
    expect(sheet(root)).toContain('Northern Wholesale');
    expect(root.textContent).toContain('Suppliers and items are never kept.');
    expect(root.textContent).toContain('Check the order before you send it.');
    expect(root.textContent).not.toContain('What an invoice must show');
  });

  it('leaves out every price, the money settings and the totals when prices are off', () => {
    const root = mount({ ...KIND, showPrices: false, totalLabel: 'Total' });
    type(root, 'Item 1 description', 'Ceramic mug');
    type(root, 'Item 1 quantity', '12');
    for (const label of ['Item 1 unit price', 'Item 1 discount (%)', 'Item 1 tax rate (%)', 'Currency', 'Name of the tax'])
      expect(() => field(root, label)).toThrow();
    const legends = [...root.querySelectorAll('legend')].map((l) => l.textContent);
    expect(legends).not.toContain('Money and tax');
    const text = sheet(root);
    expect(text).toContain('Ceramic mug');
    expect(text).toContain('12');
    expect(text).not.toContain('Unit price');
    expect(text).not.toContain('Subtotal');
    expect(text).not.toContain('Total');
    expect(root.textContent).not.toContain('Prices are before tax');
  });

  it('names the number columns after the kind and adds a date and a category per line', () => {
    const root = mount({
      ...KIND,
      lines: { quantity: 'Hours', unitPrice: 'Hourly rate', date: 'Date', category: { label: 'Category', options: ['Travel', 'Meals'] }, hint: 'Hours as decimals.' },
    });
    type(root, 'Currency', 'USD');
    type(root, 'Item 1 description', 'Workshop');
    type(root, 'Item 1 date', '2026-11-03');
    type(root, 'Item 1 category', 'Meals');
    type(root, 'Item 1 hours', '2.5');
    type(root, 'Item 1 hourly rate', '80');
    const text = sheet(root);
    for (const s of ['Hours', 'Hourly rate', 'Date', 'Category', '3 Nov 2026', 'Meals', '2.5', '$80.00', '$200.00']) expect(text).toContain(s);
    expect(text).not.toContain('Qty');
    expect(root.textContent).toContain('Hours as decimals.');
    expect(root.textContent).not.toContain('Prices are before tax');
    type(root, 'Item 1 hours', 'lots');
    expect(root.querySelector('[role="alert"]')?.textContent).toMatch(/Item 1 hours/);
  });

  it('starts each new line on the first category, with no date', () => {
    const root = mount({ ...KIND, lines: { date: 'Date', category: { label: 'Category', options: ['Travel', 'Meals'] } } });
    button(root, 'Add item').click();
    expect(field(root, 'Item 2 category').value).toBe('Travel');
    expect(field(root, 'Item 2 date').value).toBe('');
  });
});
