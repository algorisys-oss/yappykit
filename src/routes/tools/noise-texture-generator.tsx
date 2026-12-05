import { createSignal, Show } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { CheckField, ColorField, GhostButton, RangeField, download } from '../../components/DesignControls';
import { Preview } from '../previews/noise-texture-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { NOISE_KINDS, MAX_TILE, MIN_TILE, checkTile, noiseCss, noiseName, noiseSvg, type NoiseKind, type NoiseSpec } from '@core/design/noise';
import { cssRule } from '@core/css/rule';
import { safeCssValue } from '@core/css/escape';
import copy from '../../catalogue/noise-texture-generator/copy';

/**
 * The PNG is the same SVG the CSS uses, painted by the browser's own SVG
 * filter onto a canvas, so the download and the snippet cannot drift apart.
 * OffscreenCanvas cannot draw an SVG image, so this runs on the page; the
 * tile is capped at 1024 pixels, which paints in well under a second.
 */
async function paintPng(svg: string, size: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('The texture could not be drawn.'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser could not make a drawing surface.');
    ctx.drawImage(img, 0, 0, size, size);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The PNG could not be made.'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Noise Texture Generator (English only; see src/catalogue). Serves css-noise-generator too. */
export default function Tool() {
  useSeo('noise-texture-generator', copy);
  const [kind, setKind] = createSignal<NoiseKind>('fine');
  const [strength, setStrength] = createSignal(40);
  const [color, setColor] = createSignal('#000000');
  const [paintBg, setPaintBg] = createSignal(false);
  const [background, setBackground] = createSignal('#f5f0e6');
  const [size, setSize] = createSignal(256);
  const [tileable, setTileable] = createSignal(true);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);

  const spec = (): NoiseSpec => ({
    kind: kind(),
    strength: strength(),
    color: color(),
    background: paintBg() ? safeCssValue(background()) : '',
    size: Math.round(size()),
    tileable: tileable(),
  });
  const tileError = () => checkTile(Math.round(size()));
  const css = () => noiseCss(spec());

  async function save() {
    if (tileError()) return;
    setError('');
    setBusy(true);
    try {
      download(await paintPng(noiseSvg(spec()), spec().size), noiseName(spec()), 'image/png');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The PNG could not be made.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="noise-texture-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="noise"
        code={() => (tileError() ? `/* ${tileError()} */` : cssRule('.grain', css()))}
        preview={() => ({
          html: '<div class="g"></div>',
          // The preview has the same rule a visitor would paste, on a box that fills the stage.
          css: tileError() ? '' : `.g{width:100%;height:100%;border-radius:14px;${css().replace(/\n/g, '')}}`,
        })}
        initialBackdrop="light"
        actions={
          <GhostButton onClick={() => void save()} disabled={busy() || !!tileError()}>
            {busy() ? 'Painting…' : 'Download PNG'}
          </GhostButton>
        }
        previewControls={
          <>
            <Show when={error()}>
              <p class="m-0 rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
                {error()}
              </p>
            </Show>
            <p class="m-0 text-xs text-muted">
              The PNG is one {spec().size} × {spec().size} pixel tile, painted on this device from the same SVG as the CSS.
            </p>
          </>
        }
      >
        <SegmentedControl aria-label="Texture" value={kind()} onChange={setKind} options={NOISE_KINDS.map((k) => ({ value: k.value, label: k.label }))} />
        <RangeField id="noise-strength" label="Strength" value={strength()} min={0} max={100} unit="%" onChange={setStrength} />
        <ColorField id="noise-colour" label="Grain colour" value={color()} onChange={setColor} />
        <CheckField id="noise-paint-bg" label="Paint a background under the grain" checked={paintBg()} onChange={setPaintBg} />
        <Show when={paintBg()}>
          <ColorField id="noise-bg" label="Background" value={background()} onChange={setBackground} />
        </Show>
        <RangeField id="noise-size" label="Tile size" value={size()} min={MIN_TILE} max={MAX_TILE} unit="px" onChange={setSize} />
        <Show when={tileError()}>
          <p class="m-0 text-xs text-fg" role="alert">
            {tileError()}
          </p>
        </Show>
        <CheckField id="noise-tileable" label="Repeat without seams" checked={tileable()} onChange={setTileable} />
        <p class="m-0 text-xs text-muted">Grain colour is read as hex. Leave the background off to lay the grain over anything, such as a gradient.</p>
      </CssGenTool>
      <ToolContent route="noise-texture-generator" copy={copy} />
    </main>
  );
}
