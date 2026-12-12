import { C, VIEWBOX } from './kit';

/** A smooth gradient beside the same range drawn only in dots that thin out as it lightens. */
export function Preview() {
  const dots = [];
  for (let y = 0; y < 9; y++)
    for (let x = 0; x < 9; x++) {
      const dark = 1 - x / 9;
      if ((x * 7 + y * 5) % 9 < dark * 9) dots.push(<rect x={112 + x * 8.4} y={16 + y * 8} width="7" height="7" fill={C.fg} />);
    }
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="image-dithering-preview-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color={C.fg} />
          <stop offset="1" stop-color={C.paper} />
        </linearGradient>
      </defs>
      <rect x="14" y="16" width="76" height="72" rx="5" fill="url(#image-dithering-preview-g)" stroke={C.border} stroke-width="2" />
      <path d="M96 52 H106 M101 47 L106 52 L101 57" fill="none" stroke={C.muted} stroke-width="2" stroke-linecap="round" />
      <rect x="112" y="16" width="76" height="72" fill={C.paper} />
      {dots}
      <rect x="112" y="16" width="76" height="72" rx="5" fill="none" stroke={C.border} stroke-width="2" />
    </svg>
  );
}
