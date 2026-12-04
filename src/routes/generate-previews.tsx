/**
 * Card pictures for the generators and key tools. Kept beside tool-previews
 * rather than in it; TOOL_PREVIEWS there maps the keys to these.
 *
 * Same rules as tool-previews: inline SVG, colours only from tokens.
 */

const C = {
  accent: 'var(--zen-color-primary)',
  accentSoft: 'var(--zen-color-primary-soft)',
  muted: 'var(--zen-color-muted-fg)',
  border: 'var(--zen-color-border)',
  ok: 'var(--zen-color-success)',
  fg: 'var(--zen-color-foreground)',
  paper: 'var(--zen-color-background)',
};

const mono = 'ui-monospace, monospace';

/** A regenerate arrow beside a card showing one fresh value. */
function generatorPreview(value: string, caption: string, second?: string) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(30 52)" fill="none" stroke={C.accent} stroke-width="3.5" stroke-linecap="round">
        <path d="M-12 -4 A13 13 0 1 1 -9 9" />
        <path d="M-17 -10 L-12 -4 L-5 -8" stroke-linejoin="round" />
      </g>
      <g transform="translate(56 18)">
        <rect x="0" y="0" width="128" height="68" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="64" y={second ? 26 : 34} fill={C.accent} font-size="10" font-weight="700" font-family={mono} text-anchor="middle">
          {value}
        </text>
        {second && (
          <text x="64" y="41" fill={C.fg} opacity="0.55" font-size="10" font-weight="700" font-family={mono} text-anchor="middle">
            {second}
          </text>
        )}
        <text x="64" y="58" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">
          {caption}
        </text>
      </g>
    </svg>
  );
}

/** A key, and the armoured text it becomes. */
function keyPreview(caption: string, label: string) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(18 40)">
        <circle cx="14" cy="12" r="12" fill={C.accentSoft} stroke={C.accent} stroke-width="3" />
        <circle cx="14" cy="12" r="4" fill={C.paper} />
        <path d="M26 12 h30 M48 12 v9 M40 12 v6" stroke={C.accent} stroke-width="4" stroke-linecap="round" />
      </g>
      <g transform="translate(92 14)">
        <rect x="0" y="0" width="92" height="76" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="46" y="14" fill={C.muted} font-size="6.5" font-weight="700" font-family={mono} text-anchor="middle">
          {label}
        </text>
        <g fill={C.fg} opacity="0.5">
          <rect x="9" y="21" width="74" height="4" rx="2" />
          <rect x="9" y="30" width="74" height="4" rx="2" />
          <rect x="9" y="39" width="74" height="4" rx="2" />
          <rect x="9" y="48" width="46" height="4" rx="2" />
        </g>
        <text x="46" y="67" fill={C.accent} font-size="8" font-weight="700" text-anchor="middle">
          {caption}
        </text>
      </g>
    </svg>
  );
}

/** Text in, something derived out, one way. */
function derivePreview(input: string, output: string, caption: string, check?: boolean) {
  return (
    <svg viewBox="0 0 200 104" width="100%" height="100%" role="img" aria-hidden="true">
      <g transform="translate(10 30)">
        <rect x="0" y="0" width="62" height="44" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="31" y="27" fill={C.fg} font-size="10" font-weight="700" font-family={mono} text-anchor="middle">
          {input}
        </text>
      </g>
      <g stroke={C.accent} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M78 52 h14" />
        <path d="M88 47 l5 5 l-5 5" />
      </g>
      <g transform="translate(100 22)">
        <rect x="0" y="0" width="90" height="60" rx="6" fill={C.paper} stroke={C.border} stroke-width="2" />
        <text x="45" y="30" fill={C.accent} font-size="9" font-weight="700" font-family={mono} text-anchor="middle">
          {output}
        </text>
        <text x="45" y="48" fill={C.muted} font-size="8" font-weight="700" text-anchor="middle">
          {caption}
        </text>
        {check && (
          <g transform="translate(80 -6)">
            <circle r="9" fill={C.ok} />
            <path d="M-4 0 l3 3 l5 -6" stroke={C.paper} stroke-width="2.5" fill="none" stroke-linecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
}

export const UuidPreview = () => generatorPreview('0193a1f2-7c4e', 'UUID v7', '-7d1a-9b2e-…');
export const NanoidPreview = () => generatorPreview('V1StGXR8_Z5jdHi6B-myT', 'NANO ID');
export const RandomStringPreview = () => generatorPreview('k#9Qm!x2Tz@w', 'RANDOM', '7f3a9c0e5b…');
export const MockJsonPreview = () => generatorPreview('{ "name": "Ada",', 'JSON', '"age": 37 }');
export const HashPreview = () => derivePreview('abc', 'ba7816bf…', 'SHA-256');
export const FileHashPreview = () => derivePreview('.iso', 'e3b0c442…', 'MATCHES', true);
export const TotpPreview = () => generatorPreview('287 082', '2FA CODE · 29 s');
export const JwtDecoderPreview = () => derivePreview('eyJhbG…', '"sub": "42"', 'CLAIMS');
export const JwtGeneratorPreview = () => derivePreview('{ sub }', 'eyJhbG…', 'SIGNED', true);
export const RsaKeyPreview = () => keyPreview('RSA 4096', 'BEGIN PUBLIC KEY');
export const KeyPairPreview = () => keyPreview('P-256 · Ed25519', 'BEGIN PUBLIC KEY');
export const SshKeyPreview = () => keyPreview('ssh-ed25519', 'OPENSSH KEY');
export const GitignorePreview = () => generatorPreview('node_modules/', '.GITIGNORE', '.DS_Store');
export const BranchNamePreview = () => derivePreview('Add login', 'feat/PROJ-1-add…', 'BRANCH');
export const CommitPreview = () => derivePreview('feat', 'feat(api): add…', 'COMMIT');
export const ImageBase64Preview = () => derivePreview('logo.png', 'data:image/…', 'BASE64');
