import { C, VIEWBOX, MONO } from './kit';

/** A HAR file's request rows, with the secret values swapped for REDACTED. */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <rect x="24" y="12" width="152" height="80" rx="5" fill={C.paper} stroke={C.border} stroke-width="2" />
      <text x="36" y="27" font-family={MONO} font-size="8" font-weight="700" fill={C.fg}>
        .HAR
      </text>
      <rect x="36" y="36" width="40" height="6" rx="2" fill={C.muted} />
      <rect x="82" y="34" width="56" height="10" rx="1" fill={C.fg} />
      <rect x="36" y="52" width="30" height="6" rx="2" fill={C.muted} />
      <rect x="72" y="52" width="70" height="6" rx="2" fill={C.muted} />
      <rect x="36" y="68" width="48" height="6" rx="2" fill={C.muted} />
      <rect x="90" y="66" width="56" height="10" rx="1" fill={C.fg} />
      <rect x="36" y="80" width="26" height="6" rx="2" fill={C.muted} />
      <rect x="68" y="78" width="44" height="10" rx="1" fill={C.accent} />
    </svg>
  );
}
