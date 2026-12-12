/**
 * A custom checkbox that is still a native one: appearance: none removes the
 * browser's drawing and ::before draws the mark, so keyboard use, forms,
 * labels and screen readers all keep working.
 */
import { escapeHtml } from './escape';

export type CheckMark = 'tick' | 'cross' | 'dot';

export interface CheckboxSpec {
  color: string;
  size: number;
  radius: number;
  mark: CheckMark;
  label: string;
}

const MARK: Record<CheckMark, string> = {
  // Drawn with clip-path so the mark scales with the box and takes the box's ink colour.
  tick: 'clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%)',
  cross: 'clip-path: polygon(20% 0, 50% 30%, 80% 0, 100% 20%, 70% 50%, 100% 80%, 80% 100%, 50% 70%, 20% 100%, 0 80%, 30% 50%, 0 20%)',
  dot: 'border-radius: 50%',
};

export function checkboxCode(s: CheckboxSpec): { html: string; css: string } {
  const markSize = Math.round(s.size * (s.mark === 'dot' ? 0.45 : 0.6));
  const html = `<label class="checkbox">\n  <input type="checkbox">\n  <span>${escapeHtml(s.label)}</span>\n</label>`;
  const css = `.checkbox {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}
.checkbox input {
  appearance: none;
  display: grid;
  place-content: center;
  flex: none;
  width: ${s.size}px;
  height: ${s.size}px;
  margin: 0;
  border: 2px solid ${s.color};
  border-radius: ${s.radius}px;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.15s;
}
.checkbox input::before {
  content: "";
  width: ${markSize}px;
  height: ${markSize}px;
  background: #ffffff;
  ${MARK[s.mark]};
  transform: scale(0);
  transition: transform 0.15s;
}
.checkbox input:checked {
  background: ${s.color};
}
.checkbox input:checked::before {
  transform: scale(1);
}
.checkbox input:focus-visible {
  outline: 2px solid ${s.color};
  outline-offset: 2px;
}
.checkbox input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (prefers-reduced-motion: reduce) {
  .checkbox input, .checkbox input::before { transition: none; }
}`;
  return { html, css };
}
