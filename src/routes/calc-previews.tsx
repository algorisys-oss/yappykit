/**
 * Card pictures for the money calculators that are not in tool-previews.
 * TOOL_PREVIEWS there maps the keys to these.
 *
 * Same rules as tool-previews: inline SVG, colours only from tokens.
 */

const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
};

/** The monthly payment on a card, beside a balance that falls to zero. */
export function LoanCalculatorPreview() {
  // Each bar is one stretch of the loan: the balance falls slowly, then fast.
  const bars = [52, 49, 45, 40, 33, 24, 13];
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(10 22)">
        <rect x="0" y="0" width="80" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="40" y="32" fill={C.accent} font-size="11" font-weight="700" font-family="ui-monospace, monospace" text-anchor="middle">
          8,997
        </text>
        <text x="40" y="50" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">
          EMI / MONTH
        </text>
      </g>
      <g transform="translate(104 22)">
        <path d="M0 60 H88" stroke={C.border} stroke-width="2" stroke-linecap="round" />
        {bars.map((h, i) => (
          <rect x={4 + i * 12} y={58 - h} width="8" height={h} rx="2" fill={i === bars.length - 1 ? C.accent : C.accentSoft} stroke={C.accent} stroke-width="1" />
        ))}
        <text x="44" y="76" fill={C.fg} opacity="0.6" font-size="7" font-weight="700" text-anchor="middle">
          BALANCE
        </text>
      </g>
    </svg>
  );
}
