import { describe, expect, it } from 'vitest';
import { loaderCode, LOADER_KINDS } from './loader';
import { switchCode } from './toggle-switch';
import { checkboxCode } from './checkbox';
import { glitchCode } from './glitch';

describe('loaderCode', () => {
  it('every kind has markup announced to screen readers and a reduced-motion rule', () => {
    for (const kind of LOADER_KINDS) {
      const { html, css } = loaderCode({ kind, color: '#3b82f6', size: 48, speed: 1 });
      expect(html).toContain('role="status"');
      expect(html).toContain('Loading');
      expect(css).toContain('@keyframes');
      expect(css).toContain('prefers-reduced-motion');
      expect(css).toContain('#3b82f6');
    }
  });
});

describe('switchCode', () => {
  it('is a real checkbox with role=switch, so it works with the keyboard and in forms', () => {
    const { html, css } = switchCode({ on: '#16a34a', off: '#cbd5e1', knob: '#ffffff', width: 52, height: 30, label: 'Wi-Fi <on>' });
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('role="switch"');
    expect(html).toContain('Wi-Fi &lt;on&gt;');
    expect(css).toContain(':checked');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('width: 52px;');
  });
});

describe('checkboxCode', () => {
  it('styles a native checkbox, keeping focus and disabled states', () => {
    const { html, css } = checkboxCode({ color: '#7c3aed', size: 22, radius: 6, mark: 'tick', label: 'Remember me' });
    expect(html).toContain('type="checkbox"');
    expect(css).toContain('appearance: none;');
    expect(css).toContain(':checked');
    expect(css).toContain(':focus-visible');
    expect(css).toContain(':disabled');
    expect(css).toContain('#7c3aed');
  });
});

describe('glitchCode', () => {
  it('repeats the text in data-text for the two layers, escaped, and stops for reduced motion', () => {
    const { html, css } = glitchCode({ text: 'ERROR "404"', a: '#ff00c1', b: '#00fff9', intensity: 5, speed: 2 });
    expect(html).toContain('data-text="ERROR &quot;404&quot;"');
    expect(css).toContain('content: attr(data-text);');
    expect(css).toContain('prefers-reduced-motion');
    expect(css).toContain('#ff00c1');
  });
});
