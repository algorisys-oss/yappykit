import { C, VIEWBOX } from './kit';

/** Four files; two of them are the same and are linked as one set. */
export function Preview() {
  const file = (x: number, y: number, same: boolean) => (
    <>
      <path
        d={`M${x} ${y} h24 l9 9 v35 h-33 z`}
        fill={same ? C.accentSoft : C.paper}
        stroke={same ? C.accent : C.border}
        stroke-width="2"
        stroke-linejoin="round"
      />
      <g stroke={same ? C.accent : C.muted} stroke-width="2.5" stroke-linecap="round">
        <path d={`M${x + 7} ${y + 20} h19`} />
        <path d={`M${x + 7} ${y + 28} h13`} />
      </g>
    </>
  );
  return (
    <svg viewBox={VIEWBOX} width="100%" height="100%" role="img" aria-hidden="true">
      {file(14, 14, false)}
      {file(60, 14, true)}
      {file(106, 14, false)}
      {file(152, 14, true)}
      <path d="M76 66 v14 h92 v-14" fill="none" stroke={C.accent} stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="122" cy="80" r="9" fill={C.accent} />
      <path d="M118 80 h8 M118 77 h8 M118 83 h8" stroke={C.paper} stroke-width="1.6" stroke-linecap="round" />
    </svg>
  );
}
