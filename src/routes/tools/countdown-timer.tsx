import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import DateField from '../../components/DateField';
import { CalcField } from '../../components/CalcTool';
import { Preview } from '../previews/countdown-timer';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { readTimestamp } from '@core/timestamp/timestamp';
import { longDate, parseDate } from '@core/dates/calendar';
import { countdownTo } from '@core/dates/countdown-to';
import { deviceZone } from '@core/worldclock/zones';
import copy from '../../catalogue/countdown-timer/copy';

const pad = (n: number) => String(n).padStart(2, '0');

/** Countdown (English only; see src/catalogue). */
export default function Tool() {
  useSeo('countdown-timer', copy);
  const zone = deviceZone();
  const [date, setDate] = createSignal(`${new Date().getFullYear() + 1}-01-01`);
  const [time, setTime] = createSignal('00:00');
  const [name, setName] = createSignal('');
  const [now, setNow] = createSignal(Date.now());

  const target = createMemo((): { ms: number; label: string } | Error => {
    try {
      const day = parseDate(date(), 'date');
      const t = time().trim() || '00:00';
      return { ms: readTimestamp(`${date()}T${t}`, 'auto', zone).ms, label: `${longDate(day)} at ${t.slice(0, 5)}` };
    } catch (err) {
      return err as Error;
    }
  });
  const ok = () => {
    const t = target();
    return t instanceof Error ? null : t;
  };
  const parts = () => {
    const t = ok();
    return t ? countdownTo(t.ms, now()) : null;
  };

  onMount(() => {
    const original = document.title;
    // Read from the clock on every wake; a hidden tab wakes rarely but is never wrong when it does.
    const id = setInterval(() => {
      setNow(Date.now());
      const p = parts();
      if (p && !p.past) document.title = `${p.days}d ${pad(p.hours)}:${pad(p.minutes)}:${pad(p.seconds)}${name() ? ` until ${name()}` : ''}`;
      else document.title = original;
    }, 250);
    onCleanup(() => {
      clearInterval(id);
      document.title = original;
    });
  });

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="countdown-timer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-6">
        <div class="space-y-4 rounded border border-border bg-surface p-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <DateField id="countdown-date" label="Date" value={date()} onInput={setDate} />
            <DateField id="countdown-time" label="Time" type="time" value={time()} onInput={setTime} hint={`In your time zone, ${zone}.`} />
          </div>
          <CalcField id="countdown-name" label="Counting down to (optional)" value={name()} onInput={setName} placeholder="New Year" mono={false} />
        </div>

        <Show when={target() instanceof Error}>
          <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
            {(target() as Error).message}
          </p>
        </Show>

        <Show when={ok() && parts()}>
          {(p) => (
            <section class="rounded border border-border p-6 text-center" aria-labelledby="countdown-heading">
              <h2 id="countdown-heading" class="text-base font-bold">
                {p().past ? 'Time since' : 'Time until'} {name().trim() || ok()!.label}
              </h2>
              <Show when={name().trim()}>
                <p class="mt-1 text-sm text-muted">{ok()!.label}</p>
              </Show>
              <div role="timer" class="mt-5 grid grid-cols-4 gap-2 sm:gap-4">
                <For
                  each={[
                    ['Days', String(p().days)],
                    ['Hours', pad(p().hours)],
                    ['Minutes', pad(p().minutes)],
                    ['Seconds', pad(p().seconds)],
                  ]}
                >
                  {([label, value]) => (
                    <div class="rounded border border-border bg-surface px-1 py-3">
                      <div class="font-mono text-3xl font-bold tabular-nums text-fg sm:text-5xl">{value}</div>
                      <div class="mt-1 text-xs text-muted">{label}</div>
                    </div>
                  )}
                </For>
              </div>
              <Show when={p().past}>
                <p class="mt-4 text-sm text-muted">That moment has passed. The count above is the time since.</p>
              </Show>
            </section>
          )}
        </Show>
      </div>
      <ToolContent route="countdown-timer" copy={copy} />
    </main>
  );
}
