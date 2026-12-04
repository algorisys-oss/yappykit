import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { CalcSelect, CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/fuel-cost-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { fuelCost, litresPer100km, type EconomyUnit, type PriceUnit } from '@core/finance/running-cost';
import { economyFromL100 } from '@core/finance/fuel-economy';
import copy from '../../catalogue/fuel-cost-calculator/copy';

type DistanceUnit = 'km' | 'mi';
type Trip = 'one' | 'return';

const DISTANCE_UNITS: ReadonlyArray<{ value: DistanceUnit; label: string }> = [
  { value: 'km', label: 'Kilometres' },
  { value: 'mi', label: 'Miles' },
];
const TRIPS: ReadonlyArray<{ value: Trip; label: string }> = [
  { value: 'one', label: 'One way' },
  { value: 'return', label: 'Return (there and back)' },
];
const ECONOMY_UNITS: ReadonlyArray<{ value: EconomyUnit; label: string }> = [
  { value: 'l100km', label: 'L/100 km' },
  { value: 'kml', label: 'km/L' },
  { value: 'mpg-us', label: 'mpg (US)' },
  { value: 'mpg-uk', label: 'mpg (UK)' },
];
const PRICE_UNITS: ReadonlyArray<{ value: PriceUnit; label: string }> = [
  { value: 'litre', label: 'Per litre' },
  { value: 'gallon-us', label: 'Per US gallon' },
  { value: 'gallon-uk', label: 'Per UK gallon' },
];
const FUEL_NAME: Record<PriceUnit, [string, string]> = {
  litre: ['litre', 'litres'],
  'gallon-us': ['US gallon', 'US gallons'],
  'gallon-uk': ['UK gallon', 'UK gallons'],
};

/** Fuel Cost Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('fuel-cost-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [distance, setDistance] = createSignal('350');
  const [distanceUnit, setDistanceUnit] = createSignal<DistanceUnit>('km');
  const [trip, setTrip] = createSignal<Trip>('one');
  const [economy, setEconomy] = createSignal('6.5');
  const [economyUnit, setEconomyUnit] = createSignal<EconomyUnit>('l100km');
  const [price, setPrice] = createSignal('1.80');
  const [priceUnit, setPriceUnit] = createSignal<PriceUnit>('litre');
  const [people, setPeople] = createSignal('');

  const money = (n: number) => formatMoney(n, currency());

  function compute(): CalcSection[] {
    const oneWay = parseNumber(distance(), 'Distance', { min: 0 });
    const perUnit = parseNumber(economy(), 'Fuel economy', { min: 0 });
    const split = parseOptional(people(), 'People sharing the cost', 1, { min: 1, max: 1000, integer: true });
    const r = fuelCost({
      distance: trip() === 'return' ? oneWay * 2 : oneWay,
      distanceUnit: distanceUnit(),
      economy: perUnit,
      economyUnit: economyUnit(),
      price: parseNumber(price(), 'Fuel price', { min: 0 }),
      priceUnit: priceUnit(),
      people: split,
    });
    const [one, many] = FUEL_NAME[priceUnit()];
    const fuel = formatNumber(r.fuelInPriceUnit, 2);
    const miles = distanceUnit() === 'mi';
    const rows: CalcRow[] = [
      { label: 'Trip cost', value: money(r.cost), hint: trip() === 'return' ? 'There and back.' : undefined },
    ];
    if (split > 1) rows.push({ label: `Each of ${split} people pays`, value: money(r.perPerson) });
    rows.push(
      { label: 'Fuel used', value: `${fuel} ${r.fuelInPriceUnit === 1 ? one : many}` },
      miles
        ? { label: 'Cost per 100 miles', value: money(r.costPer100km * 1.609344) }
        : { label: 'Cost per 100 km', value: money(r.costPer100km) },
    );
    const e = economyFromL100(litresPer100km(perUnit, economyUnit()));
    return [
      { rows, note: 'Real use varies with speed, load, traffic and weather. Add some margin for a long trip.' },
      {
        title: 'Your fuel economy in every unit',
        rows: [
          { label: 'Litres per 100 km', value: `${formatNumber(e.l100km, 2)} L/100 km` },
          { label: 'Kilometres per litre', value: `${formatNumber(e.kml, 2)} km/L` },
          { label: 'Miles per US gallon', value: `${formatNumber(e.mpgUs, 2)} mpg (US)` },
          { label: 'Miles per UK gallon', value: `${formatNumber(e.mpgUk, 2)} mpg (UK)` },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="fuel-cost-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="fuel" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="fuel-distance" label="Distance" value={distance()} onInput={setDistance} inputMode="decimal" />
          <CalcSelect id="fuel-distance-unit" label="Distance unit" value={distanceUnit()} onChange={setDistanceUnit} options={DISTANCE_UNITS} />
          <CalcField id="fuel-economy" label="Fuel economy" value={economy()} onInput={setEconomy} inputMode="decimal" hint="From the dashboard, or the car's official figure." />
          <CalcSelect id="fuel-economy-unit" label="Economy unit" value={economyUnit()} onChange={setEconomyUnit} options={ECONOMY_UNITS} />
          <CalcField id="fuel-price" label="Fuel price" value={price()} onInput={setPrice} inputMode="decimal" />
          <CalcSelect id="fuel-price-unit" label="Price unit" value={priceUnit()} onChange={setPriceUnit} options={PRICE_UNITS} />
          <CalcSelect id="fuel-trip" label="Trip" value={trip()} onChange={setTrip} options={TRIPS} />
          <CalcField id="fuel-people" label="People sharing the cost" value={people()} onInput={setPeople} inputMode="numeric" placeholder="1" />
          <CurrencySelect id="fuel-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="fuel-cost-calculator" copy={copy} />
    </main>
  );
}
