import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes, CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/pace-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber } from '@core/calc/number';
import { KM_PER_MILE, RACES, formatDuration, parseDuration, solvePace } from '@core/units/pace';
import { racesAtPace, toKm, toPerKm, type DistanceUnit } from '@core/units/pace-plan';
import copy from '../../catalogue/pace-calculator/copy';

type Mode = 'pace' | 'time' | 'distance';

const MODES = [
  { value: 'pace', label: 'Pace' },
  { value: 'time', label: 'Finish time' },
  { value: 'distance', label: 'Distance' },
] as const;

const DISTANCES = [...RACES.map((r) => ({ value: r.id, label: r.name })), { value: 'other', label: 'Other distance' }];

const UNITS = [
  { value: 'km', label: 'Kilometres' },
  { value: 'mi', label: 'Miles' },
] as const;

const PER = [
  { value: 'km', label: 'Per kilometre' },
  { value: 'mi', label: 'Per mile' },
] as const;

/** Pace Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('pace-calculator', copy);
  const [mode, setMode] = createSignal<Mode>('pace');
  const [race, setRace] = createSignal('5k');
  const [other, setOther] = createSignal('8');
  const [otherUnit, setOtherUnit] = createSignal<DistanceUnit>('km');
  const [time, setTime] = createSignal('25:00');
  const [pace, setPace] = createSignal('5:30');
  const [per, setPer] = createSignal<DistanceUnit>('km');

  const distanceKm = () => {
    const r = RACES.find((x) => x.id === race());
    return r ? r.km : toKm(parseNumber(other(), 'Distance', { min: 0.001, max: 100_000 }), otherUnit());
  };

  function compute(): CalcSection[] {
    const r = solvePace({
      ...(mode() !== 'distance' ? { distanceKm: distanceKm() } : {}),
      ...(mode() !== 'time' ? { timeS: parseDuration(time(), 'Finish time') } : {}),
      ...(mode() !== 'pace' ? { paceSPerKm: toPerKm(parseDuration(pace(), 'Pace'), per()) } : {}),
    });
    const miles = r.distanceKm / KM_PER_MILE;
    return [
      {
        rows: [
          { label: 'Pace per kilometre', value: `${formatDuration(r.paceSPerKm)} /km` },
          { label: 'Pace per mile', value: `${formatDuration(r.paceSPerMile)} /mi` },
          { label: 'Finish time', value: formatDuration(r.timeS) },
          { label: 'Distance', value: `${formatNumber(r.distanceKm)} km`, hint: `${formatNumber(miles)} miles` },
          { label: 'Speed', value: `${formatNumber(r.speedKmh)} km/h`, hint: `${formatNumber(r.speedKmh / KM_PER_MILE)} mph` },
        ],
      },
      {
        title: 'Race times at this pace',
        rows: racesAtPace(r.paceSPerKm).map((x) => ({ label: x.race.name, value: formatDuration(x.timeS) })),
        note: 'The same pace held the whole way. Most runners slow down over longer races, so read the longer times as a best case, not a prediction.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="pace-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="pace" compute={compute}>
        <CalcModes label="Work out" value={mode()} onChange={setMode} options={MODES} />
        <div class="grid gap-4 sm:grid-cols-2">
          <Show when={mode() !== 'distance'}>
            <CalcSelect id="pace-race" label="Distance" value={race()} onChange={setRace} options={DISTANCES} />
            <Show when={race() === 'other'}>
              <CalcField id="pace-other" label="Other distance" value={other()} onInput={setOther} inputMode="decimal" />
              <CalcSelect id="pace-other-unit" label="Distance in" value={otherUnit()} onChange={setOtherUnit} options={UNITS} />
            </Show>
          </Show>
          <Show when={mode() !== 'time'}>
            <CalcField
              id="pace-time"
              label="Finish time"
              value={time()}
              onInput={setTime}
              placeholder="25:00"
              hint="h:mm:ss or mm:ss. A bare number is minutes."
            />
          </Show>
          <Show when={mode() !== 'pace'}>
            <CalcField id="pace-pace" label="Pace" value={pace()} onInput={setPace} placeholder="5:30" hint="Minutes and seconds, such as 5:30." />
            <CalcSelect id="pace-per" label="Pace is" value={per()} onChange={setPer} options={PER} />
          </Show>
        </div>
      </CalcTool>
      <ToolContent route="pace-calculator" copy={copy} />
    </main>
  );
}
