import { createSignal, For } from 'solid-js';
import { SegmentedControl } from '../lib/zen';
import { CURRENCIES, currencyForLocale } from '@core/calc/money';

/**
 * Controls the everyday calculators need beside CalcTool's CalcField: a labelled
 * select, a labelled mode switch, and the currency picker the money tools share.
 * Same classes as CalcField, so a form reads as one piece. Tool routes only.
 */

export function CalcSelect<T extends string>(props: {
  id: string;
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
  hint?: string;
}) {
  return (
    <div>
      <label class="mb-1 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <select
        id={props.id}
        value={props.value}
        onChange={(e) => props.onChange(e.currentTarget.value as T)}
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
        class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg"
      >
        <For each={props.options}>{(o) => <option value={o.value}>{o.label}</option>}</For>
      </select>
      {props.hint && (
        <p id={`${props.id}-hint`} class="mt-1 text-xs text-muted">
          {props.hint}
        </p>
      )}
    </div>
  );
}

/** A mode switch with a visible label above it, for "what do you want to work out". */
export function CalcModes<T extends string>(props: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
}) {
  return (
    <div>
      <p class="mb-1 text-sm font-medium">{props.label}</p>
      <div class="overflow-x-auto">
        <SegmentedControl options={props.options} value={props.value} onChange={props.onChange} aria-label={props.label} />
      </div>
    </div>
  );
}

/** The currency for a money page, guessed from the browser language until the person picks one. */
export function useCurrency() {
  const guess = typeof navigator === 'undefined' ? 'USD' : currencyForLocale(navigator.language ?? '');
  return createSignal(guess);
}

export function CurrencySelect(props: { id: string; value: string; onChange: (code: string) => void }) {
  return (
    <CalcSelect
      id={props.id}
      label="Currency"
      value={props.value}
      onChange={props.onChange}
      options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.code}, ${c.name}` }))}
      hint="Only changes how amounts are shown. Nothing is converted."
    />
  );
}

/**
 * A plain results table (a year-by-year schedule, an amortization table), shown
 * under CalcTool's answers. Scrolls sideways on a phone rather than squeezing.
 */
export function CalcTable(props: { id: string; caption: string; headers: readonly string[]; rows: readonly (readonly string[])[] }) {
  return (
    <div class="mt-6 overflow-x-auto rounded border border-border">
      <table id={props.id} class="w-full border-collapse text-sm">
        <caption class="px-3 py-2 text-left text-base font-bold">{props.caption}</caption>
        <thead>
          <tr class="border-b border-border bg-surface">
            <For each={props.headers}>
              {(h, i) => <th scope="col" class={`px-3 py-2 font-medium ${i() === 0 ? 'text-left' : 'text-right'}`}>{h}</th>}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={props.rows}>
            {(row) => (
              <tr class="border-b border-border last:border-0">
                <For each={row}>
                  {(cell, i) => <td class={`px-3 py-1.5 font-mono tabular-nums ${i() === 0 ? 'text-left' : 'text-right'}`}>{cell}</td>}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}
