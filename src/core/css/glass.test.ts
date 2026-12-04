import { describe, it, expect } from 'vitest';
import { GLASS_PRESETS, glassCss, glassDeclarations, glassTextContrast, type GlassSpec } from './glass';

const spec = (o: Partial<GlassSpec> = {}): GlassSpec => ({
  tint: '#ffffff',
  opacity: 20,
  blur: 12,
  saturate: 180,
  border: 30,
  radius: 16,
  ...o,
});

describe('glassDeclarations', () => {
  it('writes the tint, the prefixed and standard backdrop-filter, the edge and the corners', () => {
    expect(glassDeclarations(spec())).toEqual([
      'background: rgba(255, 255, 255, 0.2)',
      '-webkit-backdrop-filter: blur(12px) saturate(180%)',
      'backdrop-filter: blur(12px) saturate(180%)',
      'border: 1px solid rgba(255, 255, 255, 0.3)',
      'border-radius: 16px',
    ]);
  });

  it('leaves out a saturate of 100%, which does nothing', () => {
    expect(glassDeclarations(spec({ saturate: 100 }))).toContain('backdrop-filter: blur(12px)');
  });

  it('leaves out the filter and the edge when they are switched off', () => {
    expect(glassDeclarations(spec({ blur: 0, saturate: 100, border: 0, radius: 0 }))).toEqual(['background: rgba(255, 255, 255, 0.2)']);
  });
});

describe('glassTextContrast', () => {
  it('reports the backdrop colour that leaves the text weakest', () => {
    // A clear pane changes nothing, so white text on a white patch of backdrop is 1:1.
    const r = glassTextContrast(spec({ opacity: 0 }), '#ffffff', ['#000000', '#ffffff']);
    expect(r?.backdrop).toBe('#ffffff');
    expect(r?.ratio).toBeCloseTo(1, 5);
  });

  it('counts the tint: an opaque white pane gives black text 21:1 whatever is behind', () => {
    expect(glassTextContrast(spec({ opacity: 100 }), '#000000', ['#ff0000', '#0000ff'])?.ratio).toBeCloseTo(21, 5);
  });

  it('is null when a colour is not hex', () => {
    expect(glassTextContrast(spec({ tint: 'white' }), '#000', ['#fff'])).toBeNull();
  });
});

describe('GLASS_PRESETS', () => {
  it('have unique names', () => {
    expect(new Set(GLASS_PRESETS.map((p) => p.name)).size).toBe(GLASS_PRESETS.length);
  });
});

describe('glassCss', () => {
  it('writes the rule with the text colour, then a fallback for browsers without backdrop-filter', () => {
    const css = glassCss('.glass', spec(), '#0f172a');
    expect(css).toContain('.glass {\n  background: rgba(255, 255, 255, 0.2);');
    expect(css).toContain('  color: #0f172a;\n}');
    expect(css).toContain(
      '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {\n  .glass {\n    background: rgba(255, 255, 255, 0.85);\n  }\n}',
    );
  });

  it('keeps a tint that is already opaque enough and needs no fallback', () => {
    expect(glassCss('.glass', spec({ opacity: 90 }), '#000')).not.toContain('@supports');
  });
});
