import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/bmi-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { bmi, bmiCategory, healthyRange, imperialToMetric, KG_PER_LB } from '@core/health/bmi';
import copy from '../../catalogue/bmi-calculator/copy';

type Units = 'metric' | 'imperial';

const UNITS: ReadonlyArray<{ value: Units; label: string }> = [
  { value: 'metric', label: 'Metric (cm, kg)' },
  { value: 'imperial', label: 'Imperial (ft, in, lb)' },
];

/** BMI Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('bmi-calculator', copy);
  const [units, setUnits] = createSignal<Units>('metric');
  const [cm, setCm] = createSignal('175');
  const [kg, setKg] = createSignal('70');
  const [feet, setFeet] = createSignal('5');
  const [inches, setInches] = createSignal('9');
  const [pounds, setPounds] = createSignal('154');

  function compute(): CalcSection[] {
    const metric = units() === 'metric';
    const body = metric
      ? { cm: parseNumber(cm(), 'Height', { min: 50, max: 272 }), kg: parseNumber(kg(), 'Weight', { min: 2, max: 650 }) }
      : imperialToMetric(
          parseNumber(feet(), 'Height in feet', { min: 1, max: 8 }),
          parseOptional(inches(), 'Inches', 0, { min: 0, max: 11.99 }),
          parseNumber(pounds(), 'Weight', { min: 5, max: 1400 }),
        );
    const value = bmi(body.kg, body.cm);
    const range = healthyRange(body.cm);
    const show = (k: number) => (metric ? `${formatNumber(k, 1)} kg` : `${formatNumber(k / KG_PER_LB, 0)} lb`);
    const gap = body.kg < range.minKg ? range.minKg - body.kg : body.kg > range.maxKg ? body.kg - range.maxKg : 0;
    const rows = [
      { label: 'BMI', value: formatNumber(value, 1) },
      { label: 'Category', value: bmiCategory(value), hint: 'WHO bands for adults: under 18.5, 18.5 to 24.9, 25 to 29.9, and 30 or more.' },
      { label: 'BMI 18.5 to 24.9 at this height', value: `${show(range.minKg)} to ${show(range.maxKg)}` },
    ];
    if (gap > 0) rows.push({ label: body.kg < range.minKg ? 'Below that range by' : 'Above that range by', value: show(gap) });
    return [
      {
        rows,
        note: 'For adults only, and a screening number, not a diagnosis. It cannot tell muscle from fat, where the fat sits, or how fit you are. Some health bodies use lower cut-offs for people of Asian descent.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="bmi" compute={compute}>
        <CalcModes label="Units" value={units()} onChange={setUnits} options={UNITS} />
        <Show
          when={units() === 'metric'}
          fallback={
            <div class="grid gap-4 sm:grid-cols-3">
              <CalcField id="bmi-feet" label="Height (feet)" value={feet()} onInput={setFeet} inputMode="numeric" />
              <CalcField id="bmi-inches" label="Height (inches)" value={inches()} onInput={setInches} inputMode="decimal" />
              <CalcField id="bmi-pounds" label="Weight (pounds)" value={pounds()} onInput={setPounds} inputMode="decimal" />
            </div>
          }
        >
          <div class="grid gap-4 sm:grid-cols-2">
            <CalcField id="bmi-cm" label="Height (cm)" value={cm()} onInput={setCm} inputMode="decimal" />
            <CalcField id="bmi-kg" label="Weight (kg)" value={kg()} onInput={setKg} inputMode="decimal" />
          </div>
        </Show>
      </CalcTool>
      <ToolContent route="bmi-calculator" copy={copy} />
    </main>
  );
}
