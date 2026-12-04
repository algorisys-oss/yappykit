import { createMemo, createSignal, For, onMount, Show } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import { Gate } from '../../components/GenerateTool';
import { Preview } from '../previews/dice-roller';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { diceStats, flipCoins, parseDice, rollDice, type DiceRoll } from '@core/generate/dice';
import copy from '../../catalogue/dice-roller/copy';

const PRESETS = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', '2d6', '4d6dl1', '2d20kh1'] as const;
const HISTORY = 10;

type Outcome = { kind: 'dice'; notation: string; roll: DiceRoll } | { kind: 'coin'; side: 'Heads' | 'Tails' };

/** Dice Roller and Coin Flip (English only; see src/catalogue). */
export default function Tool() {
  useSeo('dice-roller', copy);
  const [notation, setNotation] = createSignal('3d6+2');
  const [outcome, setOutcome] = createSignal<Outcome | null>(null);
  const [error, setError] = createSignal('');
  const [history, setHistory] = createSignal<string[]>([]);

  /** What the notation can produce, known before any roll. */
  const range = createMemo(() => {
    try {
      const r = diceStats(parseDice(notation()));
      return `Possible totals: ${r.min} to ${r.max}${r.average === null ? '' : `, average ${r.average}`}.`;
    } catch {
      return '';
    }
  });

  function remember(line: string) {
    setHistory((h) => [line, ...h].slice(0, HISTORY));
  }

  function roll() {
    try {
      const r = rollDice(notation());
      setError('');
      setOutcome({ kind: 'dice', notation: notation().trim(), roll: r });
      remember(`${notation().trim()}: ${r.total}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Those dice could not be rolled.');
      setOutcome(null);
    }
  }

  function flip() {
    const [side] = flipCoins(1);
    setError('');
    setOutcome({ kind: 'coin', side: side! });
    remember(`Coin: ${side}`);
  }

  onMount(roll);

  const chip = 'min-h-11 rounded border border-border bg-bg px-3 font-mono text-sm text-fg transition hover:border-accent';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="dice-roller" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="dice-roller">
        <div class="mt-8 space-y-6">
          <div class="space-y-4 rounded border border-border bg-surface p-4">
            <div>
              <label class="mb-1 block text-sm font-medium" for="dice-input">
                Dice
              </label>
              <input
                id="dice-input"
                type="text"
                value={notation()}
                onInput={(e) => {
                  setNotation(e.currentTarget.value);
                  setError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') roll();
                }}
                spellcheck={false}
                autocomplete="off"
                aria-describedby="dice-input-hint"
                class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-sm text-fg"
              />
              <p id="dice-input-hint" class="mt-1 text-xs text-muted">
                {range() || 'Such as 3d6+2, d20, or 4d6dl1 to drop the lowest die.'}
              </p>
            </div>
            <div class="flex flex-wrap gap-2" role="group" aria-label="Common dice">
              <For each={PRESETS}>
                {(p) => (
                  <button type="button" class={chip} onClick={() => setNotation(p)}>
                    {p}
                  </button>
                )}
              </For>
            </div>
            <div class="flex flex-wrap gap-3">
              <Button onClick={roll}>Roll</Button>
              <Button variant="outline" color="neutral" onClick={flip}>
                Flip a coin
              </Button>
            </div>
          </div>

          <Show when={error()}>
            <p id="dice-error" class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
              {error()}
            </p>
          </Show>

          <Show when={outcome()}>
            {(o) => (
              <section class="rounded border border-border p-4" aria-live="polite">
                <Show
                  when={o().kind === 'dice' ? (o() as Extract<Outcome, { kind: 'dice' }>) : null}
                  fallback={<p class="m-0 text-4xl font-bold text-fg">{(o() as Extract<Outcome, { kind: 'coin' }>).side}</p>}
                >
                  {(d) => (
                    <>
                      <p class="m-0 text-sm text-muted">{d().notation}</p>
                      <p class="m-0 text-5xl font-bold tabular-nums text-fg">{d().roll.total}</p>
                      <p class="mb-0 mt-2 break-all font-mono text-sm text-fg">{d().roll.breakdown}</p>
                      <Show when={d().roll.breakdown.includes('(')}>
                        <p class="mb-0 mt-1 text-xs text-muted">Dice in brackets were dropped and do not count.</p>
                      </Show>
                    </>
                  )}
                </Show>
              </section>
            )}
          </Show>

          <Show when={history().length > 1}>
            <section>
              <h2 class="mb-2 text-base font-bold">Recent rolls</h2>
              <ol class="m-0 space-y-1 pl-6 font-mono text-sm text-fg">
                <For each={history()}>{(h) => <li>{h}</li>}</For>
              </ol>
            </section>
          </Show>
        </div>
      </Gate>
      <ToolContent route="dice-roller" copy={copy} />
    </main>
  );
}
