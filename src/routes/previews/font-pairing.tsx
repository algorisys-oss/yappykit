import { C, VIEWBOX } from './kit';

/** A short article: a serif headline over sans-serif body lines. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="14" y="8" width="172" height="88" rx="3" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="26" y="36" font-family="Georgia, serif" font-size="20" font-weight="700" fill={C.fg}>
        Headline
      </text>
      <text x="132" y="36" font-family="Georgia, serif" font-size="20" fill={C.accent}>
        Aa
      </text>
      {[48, 58, 68, 78].map((y, i) => (
        <rect x="26" y={y} width={[148, 140, 150, 96][i]} height="5" rx="2" fill={i === 0 ? C.accent : C.border} />
      ))}
    </svg>
  );
}
