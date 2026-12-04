import { For, Index, Show } from 'solid-js';
import { CheckField, ColorField, ControlGroup, GhostButton, ItemCard, RangeField } from './DesignControls';
import { formatRatio, wcagVerdict } from '@core/css/colour';
import type { ShadowLayer } from '@core/css/shadow';

/**
 * Pieces several CSS generators share beyond CssGenTool and DesignControls:
 * the preset row a tool opens with, a contrast reading, and the shadow layer
 * list that box-shadow, text-shadow and the button tool all edit.
 *
 * Imported by tool routes only.
 */

/**
 * The looks a visitor starts from. A row of named buttons rather than a select,
 * so every option is visible and one click applies it; the fine controls below
 * then edit the result.
 */
export function PresetPicker(props: {
  legend: string;
  names: readonly string[];
  /** The preset the controls still match, if any. */
  current: string | null;
  onPick: (name: string) => void;
}) {
  return (
    <ControlGroup legend={props.legend}>
      <div class="flex flex-wrap gap-2">
        <For each={props.names}>
          {(name) => (
            <button
              type="button"
              aria-pressed={props.current === name}
              onClick={() => props.onPick(name)}
              class={`inline-flex min-h-11 items-center rounded border px-3 text-sm font-medium transition hover:border-accent ${
                props.current === name ? 'border-accent bg-accent-soft text-fg' : 'border-border bg-bg text-fg'
              }`}
            >
              {name}
            </button>
          )}
        </For>
      </div>
    </ControlGroup>
  );
}

/**
 * One contrast measurement, with the level it reaches. `need` is the ratio
 * this particular thing must reach (4.5 for body text, 3 for an edge or a
 * focus ring); below it the line says so in the error colour.
 */
export function ContrastReadout(props: { label: string; ratio: number | null; need: number; textLevel?: boolean }) {
  return (
    <p class="m-0 text-sm" aria-live="polite">
      <span class="text-muted">{props.label}: </span>
      <Show when={props.ratio !== null} fallback={<span class="text-muted">needs hex colours to measure</span>}>
        <span class={`font-mono font-medium ${props.ratio! >= props.need ? 'text-fg' : 'text-danger'}`}>{formatRatio(props.ratio!)}</span>
        <span class={props.ratio! >= props.need ? 'text-muted' : 'text-danger'}>
          {' '}
          {props.textLevel ? `(${wcagVerdict(props.ratio!)})` : props.ratio! >= props.need ? `(passes ${props.need}:1)` : `(below ${props.need}:1)`}
        </span>
      </Show>
    </p>
  );
}

const MAX_LAYERS = 8;

/** The editable list of shadow layers, top layer first. `box` adds spread and inset. */
export function ShadowLayersEditor(props: {
  id: string;
  layers: ShadowLayer[];
  onChange: (layers: ShadowLayer[]) => void;
  box: boolean;
  /** The colour a new layer starts in. */
  newColor?: string;
}) {
  const set = (i: number, p: Partial<ShadowLayer>) => props.onChange(props.layers.map((l, j) => (j === i ? { ...l, ...p } : l)));
  return (
    <ControlGroup legend="Shadow layers">
      <Index each={props.layers}>
        {(l, i) => (
          <ItemCard>
            <p class="m-0 text-sm font-medium">Layer {i + 1}</p>
            <RangeField id={`${props.id}-${i}-x`} label="Across" value={l().x} min={-50} max={50} unit="px" onChange={(v) => set(i, { x: v })} />
            <RangeField id={`${props.id}-${i}-y`} label="Down" value={l().y} min={-50} max={50} unit="px" onChange={(v) => set(i, { y: v })} />
            <RangeField id={`${props.id}-${i}-blur`} label="Blur" value={l().blur} min={0} max={100} unit="px" onChange={(v) => set(i, { blur: v })} />
            <Show when={props.box}>
              <RangeField id={`${props.id}-${i}-spread`} label="Spread" value={l().spread} min={-50} max={50} unit="px" onChange={(v) => set(i, { spread: v })} />
            </Show>
            <ColorField id={`${props.id}-${i}-color`} label={`Layer ${i + 1} colour`} value={l().color} onChange={(c) => set(i, { color: c })} />
            <RangeField id={`${props.id}-${i}-opacity`} label="Opacity" value={l().opacity} min={0} max={100} unit="%" onChange={(v) => set(i, { opacity: v })} />
            <Show when={props.box}>
              <CheckField id={`${props.id}-${i}-inset`} label="Inset (inside the box)" checked={l().inset} onChange={(v) => set(i, { inset: v })} />
            </Show>
            <Show when={props.layers.length > 1}>
              <GhostButton onClick={() => props.onChange(props.layers.filter((_, j) => j !== i))}>Remove layer {i + 1}</GhostButton>
            </Show>
          </ItemCard>
        )}
      </Index>
      <GhostButton
        disabled={props.layers.length >= MAX_LAYERS}
        onClick={() =>
          props.onChange([
            ...props.layers,
            { x: 0, y: 4, blur: 12, spread: 0, color: props.newColor ?? '#000000', opacity: 25, inset: false },
          ])
        }
      >
        Add a layer
      </GhostButton>
    </ControlGroup>
  );
}

/**
 * Preview markup for an interactive element shown in three states at once: a
 * live one to hover and tab to, and two pinned copies in their hover and
 * keyboard-focus looks (core/css/states previewStatesCss makes the classes
 * work). The pinned copies are hidden from assistive tech and the tab order.
 */
export function statesPreview(cls: string, labelHtml: string): { html: string; css: string } {
  const item = (extra: string, caption: string, pinned: boolean) =>
    `<figure><button type="button" class="${cls}${extra}"${pinned ? ' tabindex="-1" aria-hidden="true"' : ''}>${labelHtml}</button><figcaption>${caption}</figcaption></figure>`;
  return {
    html: `<div class="row">${item('', 'Try it', false)}${item(' is-hover', 'Hover', true)}${item(' is-focus', 'Keyboard focus', true)}</div>`,
    css:
      '.row{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start;justify-content:center}' +
      'figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:12px}' +
      'figcaption{font-size:12px;opacity:.75}button{font-family:inherit}',
  };
}
