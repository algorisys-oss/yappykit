import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/calorie-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { imperialToMetric } from '@core/health/bmi';
import { dailyCalories, ACTIVITY, type ActivityId, type Sex } from '@core/health/calories';
import copy from '../../catalogue/calorie-calculator/copy';

type Units = 'metric' | 'imperial';

const UNITS: ReadonlyArray<{ value: Units; label: string }> = [
  { value: 'metric', label: 'Metric (cm, kg)' },
  { value: 'imperial', label: 'Imperial (ft, in, lb)' },
];
const SEXES: ReadonlyArray<{ value: Sex; label: string }> = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
];
const LEVELS = ACTIVITY.map((a) => ({ value: a.id as ActivityId, label: a.label }));
const KJ_PER_KCAL = 4.184;
const kcal = (n: number) => `${formatNumber(Math.round(n), 0)} kcal`;

/** Calorie Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('calorie-calculator', copy);
  const [units, setUnits] = createSignal<Units>('metric');
  const [sex, setSex] = createSignal<Sex>('female');
  const [age, setAge] = createSignal('35');
  const [cm, setCm] = createSignal('165');
  const [kg, setKg] = createSignal('65');
  const [feet, setFeet] = createSignal('5');
  const [inches, setInches] = createSignal('5');
  const [pounds, setPounds] = createSignal('143');
  const [activity, setActivity] = createSignal<ActivityId>('light');

  function compute(): CalcSection[] {
    const years = parseNumber(age(), 'Age', { min: 18, max: 100 });
    const size =
      units() === 'metric'
        ? { cm: parseNumber(cm(), 'Height', { min: 100, max: 250 }), kg: parseNumber(kg(), 'Weight', { min: 30, max: 300 }) }
        : imperialToMetric(
            parseNumber(feet(), 'Height in feet', { min: 3, max: 8 }),
            parseOptional(inches(), 'Inches', 0, { min: 0, max: 11.99 }),
            parseNumber(pounds(), 'Weight', { min: 66, max: 660 }),
          );
    const r = dailyCalories({ sex: sex(), age: years, ...size }, activity());
    return [
      {
        rows: [
          { label: 'Resting energy (BMR)', value: kcal(r.bmr), hint: 'What your body burns at complete rest, by the Mifflin-St Jeor equation.' },
          { label: 'To keep your weight', value: kcal(r.maintain), hint: `About ${formatNumber(Math.round((r.maintain * KJ_PER_KCAL) / 10) * 10, 0)} kJ a day.` },
        ],
      },
      {
        title: 'Targets a day',
        rows: [
          { label: 'Lose about 0.25 kg (0.5 lb) a week', value: kcal(r.mildLoss) },
          { label: 'Lose about 0.5 kg (1 lb) a week', value: kcal(r.loss) },
          { label: 'Gain about 0.5 kg (1 lb) a week', value: kcal(r.gain) },
        ],
        note: 'An estimate for a typical adult. Real needs differ by a few hundred calories either way. Loss targets never go below the resting figure. Not for pregnancy, under-18s or medical diets; ask a doctor or dietitian.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="calorie" compute={compute}>
        <CalcModes label="Units" value={units()} onChange={setUnits} options={UNITS} />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcSelect id="calorie-sex" label="Sex" value={sex()} onChange={setSex} options={SEXES} hint="The equation has one constant for each." />
          <CalcField id="calorie-age" label="Age (years)" value={age()} onInput={setAge} inputMode="numeric" />
          <Show
            when={units() === 'metric'}
            fallback={
              <>
                <CalcField id="calorie-feet" label="Height (feet)" value={feet()} onInput={setFeet} inputMode="numeric" />
                <CalcField id="calorie-inches" label="Height (inches)" value={inches()} onInput={setInches} inputMode="decimal" />
                <CalcField id="calorie-pounds" label="Weight (pounds)" value={pounds()} onInput={setPounds} inputMode="decimal" />
              </>
            }
          >
            <CalcField id="calorie-cm" label="Height (cm)" value={cm()} onInput={setCm} inputMode="decimal" />
            <CalcField id="calorie-kg" label="Weight (kg)" value={kg()} onInput={setKg} inputMode="decimal" />
          </Show>
          <CalcSelect id="calorie-activity" label="Activity" value={activity()} onChange={setActivity} options={LEVELS} />
        </div>
      </CalcTool>
      <ToolContent route="calorie-calculator" copy={copy} />
    </main>
  );
}
