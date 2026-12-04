import { For, Show, createSignal, createEffect, type JSX } from 'solid-js';

/**
 * The small native controls the design tools are built from: a colour, a
 * number on a slider, a choice, a tick box. Native rather than zen because a
 * generator has a dozen of them on one screen, and <input type="range"> and
 * <input type="color"> are already accessible, keyboard-driven and free.
 *
 * Imported by tool routes only.
 */

const field = 'min-h-11 rounded border border-border bg-bg px-3 text-sm text-fg';

export function FieldLabel(props: { for: string; children: JSX.Element; hint?: string }) {
  return (
    <label class="mb-1 flex items-baseline justify-between gap-2 text-sm font-medium" for={props.for}>
      <span>{props.children}</span>
      <Show when={props.hint}>
        <span class="text-xs font-normal text-muted">{props.hint}</span>
      </Show>
    </label>
  );
}

/**
 * A colour, as a swatch and as text. The text box takes any CSS colour, and
 * the swatch follows it whenever the text is a hex the native picker can show.
 */
export function ColorField(props: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = createSignal(props.value);
  createEffect(() => setText(props.value));
  const hex = () => (/^#[0-9a-f]{6}$/i.test(props.value) ? props.value : /^#[0-9a-f]{3}$/i.test(props.value) ? `#${[...props.value.slice(1)].map((c) => c + c).join('')}` : '#000000');
  return (
    <div>
      <FieldLabel for={props.id}>{props.label}</FieldLabel>
      <div class="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${props.label}, colour picker`}
          value={hex()}
          onInput={(e) => props.onChange(e.currentTarget.value)}
          class="h-11 w-12 shrink-0 cursor-pointer rounded border border-border bg-bg p-1"
        />
        <input
          id={props.id}
          type="text"
          value={text()}
          spellcheck={false}
          autocomplete="off"
          onInput={(e) => {
            setText(e.currentTarget.value);
            if (typeof CSS === 'undefined' || CSS.supports('color', e.currentTarget.value)) props.onChange(e.currentTarget.value);
          }}
          class={`${field} box-border w-full min-w-0 font-mono`}
        />
      </div>
    </div>
  );
}

/** A number on a slider, with a box beside it for typing an exact value. */
export function RangeField(props: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const set = (raw: string) => {
    const n = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(n)) props.onChange(n);
  };
  return (
    <div>
      <FieldLabel for={props.id}>{props.label}</FieldLabel>
      <div class="flex items-center gap-3">
        <input
          type="range"
          aria-label={props.label}
          min={props.min}
          max={props.max}
          step={props.step ?? 1}
          value={Math.min(props.max, Math.max(props.min, props.value))}
          onInput={(e) => set(e.currentTarget.value)}
          class="min-w-0 flex-1 accent-[var(--zen-color-primary)]"
        />
        <div class="flex shrink-0 items-center gap-1">
          <input
            id={props.id}
            type="number"
            inputmode="decimal"
            step={props.step ?? 1}
            value={props.value}
            onInput={(e) => set(e.currentTarget.value)}
            class={`${field} w-20 font-mono`}
          />
          <Show when={props.unit}>
            <span class="w-6 text-xs text-muted">{props.unit}</span>
          </Show>
        </div>
      </div>
    </div>
  );
}

/** A plain number box, for values with no natural slider range. */
export function NumberField(props: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
  min?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <div>
      <FieldLabel for={props.id} hint={props.hint}>{props.label}</FieldLabel>
      <div class="flex items-center gap-1">
        <input
          id={props.id}
          type="number"
          inputmode="decimal"
          min={props.min}
          step={props.step ?? 'any'}
          value={props.value}
          onInput={(e) => {
            const raw = e.currentTarget.value;
            const n = Number(raw);
            if (raw.trim() !== '' && Number.isFinite(n)) props.onChange(n);
          }}
          class={`${field} box-border w-full min-w-0 font-mono`}
        />
        <Show when={props.unit}>
          <span class="shrink-0 text-xs text-muted">{props.unit}</span>
        </Show>
      </div>
    </div>
  );
}

export function SelectField<T extends string>(props: {
  id: string;
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <FieldLabel for={props.id}>{props.label}</FieldLabel>
      <select
        id={props.id}
        value={props.value}
        onChange={(e) => props.onChange(e.currentTarget.value as T)}
        class={`${field} box-border w-full`}
      >
        <For each={props.options}>{(o) => <option value={o.value}>{o.label}</option>}</For>
      </select>
    </div>
  );
}

export function CheckField(props: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label class="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-fg" for={props.id}>
      <input
        id={props.id}
        type="checkbox"
        checked={props.checked}
        onChange={(e) => props.onChange(e.currentTarget.checked)}
        class="h-5 w-5 accent-[var(--zen-color-primary)]"
      />
      {props.label}
    </label>
  );
}

export function TextField(props: {
  id: string;
  label: string;
  value: string;
  onInput: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  return (
    <div>
      <FieldLabel for={props.id}>{props.label}</FieldLabel>
      <input
        id={props.id}
        type="text"
        value={props.value}
        placeholder={props.placeholder}
        spellcheck={false}
        autocomplete="off"
        onInput={(e) => props.onInput(e.currentTarget.value)}
        class={`${field} box-border w-full ${props.mono ? 'font-mono' : ''}`}
      />
    </div>
  );
}

/** A secondary button that matches the site's outlined buttons. */
export function GhostButton(props: { onClick: () => void; children: JSX.Element; disabled?: boolean; title?: string }) {
  return (
    <button
      type="button"
      onClick={() => props.onClick()}
      disabled={props.disabled}
      title={props.title}
      class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-4 text-sm font-medium text-fg transition hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
    >
      {props.children}
    </button>
  );
}

/** Save bytes or text as a file. */
export function download(data: Blob | string, name: string, type = 'text/plain;charset=utf-8') {
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Copy text, and flip a label to "Copied" for a moment. */
export function useCopy() {
  const [copied, setCopied] = createSignal<string | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  async function copy(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    clearTimeout(timer);
    timer = setTimeout(() => setCopied(null), 1500);
  }
  return { copied, copy };
}

/** A titled group of controls. Resets the native fieldset's padding and min-width, which overflow a narrow panel. */
export function ControlGroup(props: { legend: string; children: JSX.Element }) {
  return (
    <fieldset class="m-0 min-w-0 space-y-3 border-0 p-0">
      <legend class="mb-2 p-0 text-sm font-bold">{props.legend}</legend>
      {props.children}
    </fieldset>
  );
}

/** One item in a repeatable list (a colour stop, a shadow layer), as a quiet card. */
export function ItemCard(props: { children: JSX.Element }) {
  return <div class="space-y-2 rounded border border-border bg-bg p-3">{props.children}</div>;
}
