/**
 * An interactive element's CSS as one rule per state. The order is the order
 * the cascade needs: :active comes after :hover so a press shows while the
 * pointer is still over the element.
 */
import { cssRule } from './rule';

export interface StateRules {
  base: string[];
  hover: string[];
  focusVisible: string[];
  active: string[];
  /** Add a rule that switches the transition off for people who ask for less motion. */
  reducedMotion?: boolean;
}

const STATES = [
  ['hover', ':hover', 'is-hover'],
  ['focusVisible', ':focus-visible', 'is-focus'],
  ['active', ':active', 'is-active'],
] as const;

export function statesCss(selector: string, rules: StateRules): string {
  const blocks = [cssRule(selector, rules.base)];
  for (const [key, pseudo] of STATES) if (rules[key].length) blocks.push(cssRule(`${selector}${pseudo}`, rules[key]));
  if (rules.reducedMotion) {
    const inner = cssRule(selector, ['transition: none'])
      .split('\n')
      .map((l) => `  ${l}`)
      .join('\n');
    blocks.push(`@media (prefers-reduced-motion: reduce) {\n${inner}\n}`);
  }
  return blocks.join('\n\n');
}

/**
 * The same rules for a preview that shows every state at once: each pseudo
 * class also answers to a class, so a copy of the element can be pinned in its
 * hover or focus look beside the live one.
 */
export function previewStatesCss(selector: string, rules: StateRules): string {
  const one = (sel: string, decls: readonly string[]) => `${sel}{${decls.map((d) => `${d};`).join('')}}`;
  let css = one(selector, rules.base);
  for (const [key, pseudo, cls] of STATES) {
    if (rules[key].length) css += one(`${selector}${pseudo},${selector}.${cls}`, rules[key]);
  }
  return css;
}
