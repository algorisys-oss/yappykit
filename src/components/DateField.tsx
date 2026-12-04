import { Show } from 'solid-js';

/**
 * A labelled native date or time picker, styled like CalcField so it sits in
 * the same calculator forms. Native rather than a custom calendar: it is the
 * control phones are best at, it is accessible as it stands, and a date input
 * always reports YYYY-MM-DD whatever order the visitor's locale shows, which is
 * what core/dates/calendar reads.
 */
export default function DateField(props: {
  id: string;
  label: string;
  type?: 'date' | 'time';
  value: string;
  onInput: (value: string) => void;
  hint?: string;
  /** Seconds step for a time input; 1 shows a seconds box. */
  step?: number;
}) {
  return (
    <div>
      <label class="mb-1 block text-sm font-medium" for={props.id}>
        {props.label}
      </label>
      <input
        id={props.id}
        type={props.type ?? 'date'}
        value={props.value}
        step={props.step}
        onInput={(e) => props.onInput(e.currentTarget.value)}
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
        class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 text-sm text-fg font-mono"
      />
      <Show when={props.hint}>
        <p id={`${props.id}-hint`} class="mt-1 text-xs text-muted">
          {props.hint}
        </p>
      </Show>
    </div>
  );
}
