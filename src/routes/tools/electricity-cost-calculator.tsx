import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CurrencySelect, useCurrency } from '../../components/CalcExtras';
import { Preview } from '../previews/electricity-cost-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, formatNumber } from '@core/calc/number';
import { formatMoney } from '@core/calc/money';
import { electricityCost } from '@core/finance/running-cost';
import copy from '../../catalogue/electricity-cost-calculator/copy';

const kwh = (n: number) => `${formatNumber(n, 2)} kWh`;

/** Electricity Cost Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('electricity-cost-calculator', copy);
  const [currency, setCurrency] = useCurrency();
  const [watts, setWatts] = createSignal('2,000');
  const [hours, setHours] = createSignal('3');
  const [price, setPrice] = createSignal('0.25');

  const money = (n: number) => formatMoney(n, currency());

  function compute(): CalcSection[] {
    const r = electricityCost({
      watts: parseNumber(watts(), 'Power', { min: 0 }),
      hoursPerDay: parseNumber(hours(), 'Hours used a day', { min: 0, max: 24 }),
      pricePerKwh: parseNumber(price(), 'Price per kWh', { min: 0 }),
    });
    return [
      {
        rows: [
          { label: 'Per day', value: money(r.perDay), hint: `${kwh(r.kwhPerDay)} a day.` },
          { label: 'Per month', value: money(r.perMonth), hint: 'An average month: a twelfth of the year.' },
          { label: 'Per year', value: money(r.perYear), hint: `${kwh(r.kwhPerYear)} a year.` },
          { label: 'Per hour of use', value: money(r.perHour) },
        ],
        note: 'Uses the rated power for every hour it runs. Fridges, heaters and air conditioners cycle on and off, so they often use less.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="electricity-cost-calculator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="power" compute={compute}>
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField id="power-watts" label="Power (watts)" value={watts()} onInput={setWatts} inputMode="decimal" hint="On the label or the plug. 1.5 kW is 1,500 W." />
          <CalcField id="power-hours" label="Hours used a day" value={hours()} onInput={setHours} inputMode="decimal" hint="30 minutes is 0.5." />
          <CalcField id="power-price" label="Price per kWh" value={price()} onInput={setPrice} inputMode="decimal" hint="On your bill, as the unit rate." />
          <CurrencySelect id="power-currency" value={currency()} onChange={setCurrency} />
        </div>
      </CalcTool>
      <ToolContent route="electricity-cost-calculator" copy={copy} />
    </main>
  );
}
