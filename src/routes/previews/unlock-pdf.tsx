import { C, VIEWBOX } from './kit';

/**
 * A document with an open padlock: the lock is off, the shackle swung clear.
 * The counterpart to the closed-padlock PDF Password card, so the two read as
 * opposites at a glance.
 */
export function Preview() {
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {/* The document, with the folded corner the other PDF cards use */}
      <path
        d="M40 12 h34 l18 18 v60 a4 4 0 0 1 -4 4 h-48 a4 4 0 0 1 -4 -4 V16 a4 4 0 0 1 4 -4 z"
        fill={C.paper}
        stroke={C.border}
        stroke-width="2"
      />
      <path d="M74 12 v18 h18" fill="none" stroke={C.border} stroke-width="2" />
      {/* Lines of text, now fully legible: the lock is off */}
      <g stroke={C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d="M48 44 h30" />
        <path d="M48 54 h30" />
        <path d="M48 64 h18" />
      </g>
      {/* The padlock body, over the document's edge */}
      <rect x="92" y="52" width="44" height="34" rx="6" fill={C.accent} />
      {/* The shackle, open: hinged on the left and swung up and clear */}
      <path
        d="M101 52 v-9 a13 13 0 0 1 24 -6"
        fill="none"
        stroke={C.accent}
        stroke-width="6"
        stroke-linecap="round"
      />
      {/* The keyhole */}
      <circle cx="114" cy="66" r="4.5" fill={C.paper} />
      <path d="M114 69 v6" stroke={C.paper} stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
