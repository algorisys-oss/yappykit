/**
 * A toggle switch that is a real checkbox underneath, with role="switch":
 * it works with the keyboard, sends a value with a form, and is announced as
 * "on" or "off". Only its look is changed, with appearance: none.
 */
import { escapeHtml } from './escape';

export interface SwitchSpec {
  on: string;
  off: string;
  knob: string;
  width: number;
  height: number;
  label: string;
}

export function switchCode(s: SwitchSpec): { html: string; css: string } {
  const pad = Math.max(2, Math.round(s.height / 10));
  const knob = s.height - pad * 2;
  const travel = s.width - knob - pad * 2;
  const html = `<label class="switch">\n  <input type="checkbox" role="switch">\n  <span>${escapeHtml(s.label)}</span>\n</label>`;
  const css = `.switch {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}
.switch input {
  appearance: none;
  position: relative;
  flex: none;
  width: ${s.width}px;
  height: ${s.height}px;
  margin: 0;
  border-radius: ${s.height}px;
  background: ${s.off};
  cursor: pointer;
  transition: background-color 0.2s;
}
.switch input::before {
  content: "";
  position: absolute;
  top: ${pad}px;
  left: ${pad}px;
  width: ${knob}px;
  height: ${knob}px;
  border-radius: 50%;
  background: ${s.knob};
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.3);
  transition: transform 0.2s;
}
.switch input:checked {
  background: ${s.on};
}
.switch input:checked::before {
  transform: translateX(${travel}px);
}
.switch input:focus-visible {
  outline: 2px solid ${s.on};
  outline-offset: 2px;
}
.switch input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (prefers-reduced-motion: reduce) {
  .switch input, .switch input::before { transition: none; }
}`;
  return { html, css };
}
