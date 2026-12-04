import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/proportion-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber } from '@core/calc/number';
import { formatResult } from '@core/maths/expression';
import { solveFor, type Term } from '@core/maths/proportion';
import copy from '../../catalogue/proportion-calculator/copy';

const LABELS: Record<Term, string> = {
  a: 'First top (a)',
  b: 'First bottom (b)',
  c: 'Second top (c)',
  d: 'Second bottom (d)',
};

/** Proportion Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('proportion-calculator', copy);
  const [values, setValues] = createSignal<Record<Term, string>>({ a: '3', b: '4', c: '6', d: '' });
  const set = (t: Term) => (v: string) => setValues((old) => ({ ...old, [t]: v }));
  const read = (t: Term) => (values()[t].trim() === '' ? null : parseNumber(values()[t], LABELS[t]));

  function compute(): CalcSection[] | null {
    const r = solveFor({ a: read('a'), b: read('b'), c: read('c'), d: read('d') });
    const all = { a: read('a'), b: read('b'), c: read('c'), d: read('d'), [r.missing]: r.value } as Record<Term, number>;
    const show = (t: Term) => formatResult(all[t]);
    return [
      {
        rows: [
          { label: `x (${r.missing})`, value: formatResult(r.value) },
          { label: 'Proportion', value: `${show('a')}/${show('b')} = ${show('c')}/${show('d')}` },
          { label: 'As a ratio', value: `${show('a')} : ${show('b')} = ${show('c')} : ${show('d')}` },
        ],
        note: 'Shown to 12 significant digits.',
      },
      { title: 'Working', rows: r.steps.map((s, i) => ({ label: `Step ${i + 1}`, value: s })) },
    ];
  }

  const field = (t: Term) => <CalcField id={`proportion-${t}`} label={LABELS[t]} value={values()[t]} onInput={set(t)} inputMode="decimal" />;

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="proportion-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="proportion" compute={compute}>
        <p class="m-0 font-mono text-sm text-fg">a / b = c / d</p>
        <div class="grid grid-cols-2 gap-4">
          {field('a')}
          {field('c')}
          {field('b')}
          {field('d')}
        </div>
        <p class="m-0 text-xs text-muted">Fill in three boxes and leave the one you want to find empty.</p>
      </CalcTool>
      <ToolContent route="proportion-calculator" copy={copy} />
    </main>
  );
}
