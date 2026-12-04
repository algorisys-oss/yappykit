import { describe, it, expect } from 'vitest';
import { BUTTON_PRESETS, buttonChecks, buttonRules, type ButtonSpec } from './button';

const spec = (o: Partial<ButtonSpec> = {}): ButtonSpec => ({
  variant: 'solid',
  color: '#3d5afe',
  label: '#ffffff',
  page: '#ffffff',
  ring: '#1b1f3b',
  radius: 8,
  padY: 12,
  padX: 20,
  fontSize: 16,
  ...o,
});

describe('buttonRules', () => {
  it('fills a solid button and darkens it on hover', () => {
    const r = buttonRules(spec());
    expect(r.base).toContain('background: #3d5afe');
    expect(r.base).toContain('color: #ffffff');
    expect(r.base).toContain('padding: 12px 20px');
    expect(r.hover).toEqual(['background: #364fe0', 'border-color: #364fe0']);
  });

  it('keeps an outline button clear and tints it on hover', () => {
    const r = buttonRules(spec({ variant: 'outline', label: '#3d5afe' }));
    expect(r.base).toContain('background: transparent');
    expect(r.base).toContain('border: 2px solid #3d5afe');
    expect(r.hover).toEqual(['background: rgba(61, 90, 254, 0.1)']);
  });

  it('always draws a visible focus ring and never removes the outline', () => {
    for (const variant of ['solid', 'outline', 'soft', 'brutal'] as const) {
      const r = buttonRules(spec({ variant }));
      expect(r.focusVisible).toEqual(['outline: 3px solid #1b1f3b', 'outline-offset: 2px']);
      expect([...r.base, ...r.hover, ...r.active].some((d) => /outline:\s*(none|0)/.test(d))).toBe(false);
    }
  });

  it('borrows the neo-brutal press for the brutal variant', () => {
    const r = buttonRules(spec({ variant: 'brutal', color: '#ffde59', label: '#111111' }));
    expect(r.base).toContain('box-shadow: 4px 4px 0 0 #111111');
    expect(r.active).toEqual(['transform: translate(4px, 4px)', 'box-shadow: none']);
  });
});

describe('buttonChecks', () => {
  it('measures the label at rest and on hover, and the ring against the page', () => {
    const c = buttonChecks(spec({ color: '#000000', label: '#ffffff', ring: '#ffffff', page: '#ffffff' }));
    expect(c?.label).toBeCloseTo(21, 5);
    expect(c?.ring).toBeCloseTo(1, 5);
  });

  it('measures a soft button against its tint laid over the page', () => {
    const c = buttonChecks(spec({ variant: 'soft', color: '#000000', label: '#000000', page: '#ffffff' }));
    // 15% black over white is #d9d9d9, which black text reads at about 14.9:1.
    expect(c?.label).toBeCloseTo(14.9, 1);
  });
});

describe('BUTTON_PRESETS', () => {
  it('have unique names and pass AA for the label and 3:1 for the ring', () => {
    expect(new Set(BUTTON_PRESETS.map((p) => p.name)).size).toBe(BUTTON_PRESETS.length);
    for (const p of BUTTON_PRESETS) {
      const c = buttonChecks(p.spec)!;
      expect(c.label, p.name).toBeGreaterThanOrEqual(4.5);
      expect(c.hover, p.name).toBeGreaterThanOrEqual(4.5);
      expect(c.ring, p.name).toBeGreaterThanOrEqual(3);
    }
  });
});
