import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/scientific-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { calculate } from '@core/maths/calculator';
import type { AngleUnit } from '@core/maths/expression';
import copy from '../../catalogue/scientific-calculator/copy';

const ANGLES: ReadonlyArray<{ value: AngleUnit; label: string }> = [
  { value: 'deg', label: 'Degrees' },
  { value: 'rad', label: 'Radians' },
];

/** [shown, inserted, spoken name]; a null insert is a command. */
type Key = readonly [string, string | null, string];

const KEYS: readonly Key[] = [
  ['sin', 'sin(', 'sine'], ['cos', 'cos(', 'cosine'], ['tan', 'tan(', 'tangent'], ['(', '(', 'open bracket'], [')', ')', 'close bracket'],
  ['sin⁻¹', 'asin(', 'inverse sine'], ['cos⁻¹', 'acos(', 'inverse cosine'], ['tan⁻¹', 'atan(', 'inverse tangent'], ['xʸ', '^', 'power'], ['n!', '!', 'factorial'],
  ['ln', 'ln(', 'natural log'], ['log', 'log(', 'log base 10'], ['√', 'sqrt(', 'square root'], ['π', 'pi', 'pi'], ['e', 'e', 'e'],
  ['7', '7', '7'], ['8', '8', '8'], ['9', '9', '9'], ['÷', '÷', 'divide'], ['%', '%', 'percent'],
  ['4', '4', '4'], ['5', '5', '5'], ['6', '6', '6'], ['×', '×', 'times'], ['mod', ' mod ', 'remainder'],
  ['1', '1', '1'], ['2', '2', '2'], ['3', '3', '3'], ['−', '−', 'minus'], ['C', null, 'clear'],
  ['0', '0', '0'], ['.', '.', 'decimal point'], ['=', null, 'equals, save to history'], ['+', '+', 'plus'], ['⌫', null, 'backspace'],
];

const HISTORY = 10;

/** Scientific Calculator, a typed expression with a keypad (English only; see src/catalogue). */
export default function Tool() {
  useSeo('scientific-calculator', copy);
  const [expr, setExpr] = createSignal('sqrt(2) × sin(45)');
  const [angle, setAngle] = createSignal<AngleUnit>('deg');
  const [history, setHistory] = createSignal<{ expr: string; text: string }[]>([]);
  let input!: HTMLInputElement;

  function place(next: string, caret: number) {
    setExpr(next);
    input.value = next;
    input.focus();
    input.setSelectionRange(caret, caret);
  }

  function insert(text: string) {
    const v = expr();
    const start = input.selectionStart ?? v.length;
    const end = input.selectionEnd ?? v.length;
    place(v.slice(0, start) + text + v.slice(end), start + text.length);
  }

  function backspace() {
    const v = expr();
    const start = input.selectionStart ?? v.length;
    const end = input.selectionEnd ?? v.length;
    if (start !== end) place(v.slice(0, start) + v.slice(end), start);
    else if (start > 0) place(v.slice(0, start - 1) + v.slice(start), start - 1);
  }

  function save() {
    try {
      const { text } = calculate(expr(), angle());
      setHistory((h) => [{ expr: expr(), text }, ...h.filter((x) => x.expr !== expr())].slice(0, HISTORY));
    } catch {
      // CalcTool is already showing the message for this input.
    }
  }

  function press(k: Key) {
    if (k[1] !== null) return insert(k[1]);
    if (k[0] === 'C') return place('', 0);
    if (k[0] === '⌫') return backspace();
    save();
  }

  function compute(): CalcSection[] | null {
    if (expr().trim() === '') return null;
    return [{ rows: [{ label: 'Answer', value: calculate(expr(), angle()).text }], note: 'Rounded to 12 significant digits.' }];
  }

  const key = 'min-h-11 rounded border border-border bg-bg px-1 text-sm font-medium text-fg transition hover:border-accent';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="scientific-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="scientific" compute={compute} empty="Type a calculation, such as 2 + 3 × 4.">
        <div>
          <label class="mb-1 block text-sm font-medium" for="scientific-input">
            Calculation
          </label>
          <input
            ref={input}
            id="scientific-input"
            type="text"
            value={expr()}
            onInput={(e) => setExpr(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save();
            }}
            spellcheck={false}
            autocomplete="off"
            aria-describedby="scientific-input-hint"
            class="min-h-11 box-border w-full rounded border border-border bg-bg px-3 font-mono text-base text-fg"
          />
          <p id="scientific-input-hint" class="mt-1 text-xs text-muted">
            Type or tap. Press Enter or = to keep the answer in the history below.
          </p>
        </div>
        <CalcModes label="Angles in" value={angle()} onChange={setAngle} options={ANGLES} />
        <div class="grid grid-cols-5 gap-2" role="group" aria-label="Keypad">
          <For each={KEYS}>
            {(k) => (
              <button
                type="button"
                class={k[0] === '=' ? `${key} border-accent bg-accent text-accent-fg` : key}
                aria-label={k[0] === k[2] ? undefined : k[2]}
                onClick={() => press(k)}
              >
                {k[0]}
              </button>
            )}
          </For>
        </div>
      </CalcTool>
      <Show when={history().length > 0}>
        <section class="mt-6">
          <h2 class="mb-2 text-base font-bold">History</h2>
          <ul class="m-0 list-none space-y-1 p-0">
            <For each={history()}>
              {(h) => (
                <li>
                  <button
                    type="button"
                    class="min-h-11 w-full rounded border border-border bg-transparent px-3 text-left font-mono text-sm text-fg transition hover:border-accent"
                    onClick={() => place(h.expr, h.expr.length)}
                    aria-label={`Use again: ${h.expr} = ${h.text}`}
                  >
                    {h.expr} = {h.text}
                  </button>
                </li>
              )}
            </For>
          </ul>
        </section>
      </Show>
      <ToolContent route="scientific-calculator" copy={copy} />
    </main>
  );
}
