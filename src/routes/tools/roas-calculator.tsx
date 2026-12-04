import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import AdMetricTool from '../../components/AdMetricTool';
import { CalcField, type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/roas-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { formatNumber, parseNumber } from '@core/calc/number';
import { breakEvenRoas, roasProfit } from '@core/finance/ad-metrics';
import copy from '../../catalogue/roas-calculator/copy';

/** ROAS Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('roas-calculator', copy);
  const [margin, setMargin] = createSignal('');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <AdMetricTool
        id="roas"
        metric="roas"
        modes={{ rate: 'ROAS', amount: 'Sales needed', count: 'Spend allowed' }}
        kinds={{ rate: 'times', amount: 'money', count: 'money' }}
        defaults={{ rate: '4', amount: '2,000', count: '500' }}
        hints={{ rate: 'Revenue for each 1 spent on ads: 4 means 4:1, or 400%.', amount: 'Sales the ads brought in.' }}
        note="ROAS counts revenue, not profit. Add your margin to see whether the ads pay for themselves."
        more={(v) => [{ label: 'ROAS as a percent', value: `${formatNumber(v.rate * 100, 0)}%` }]}
        sections={(v, show): CalcSection[] => {
          if (margin().trim() === '') return [];
          const pct = parseNumber(margin(), 'Profit margin', { min: 0, max: 100 });
          const even = breakEvenRoas(pct);
          const profit = roasProfit(v.amount, v.count, pct);
          return [
            {
              title: 'Against your margin',
              rows: [
                { label: 'Break-even ROAS', value: `${formatNumber(even, 2)}x`, hint: `1 ÷ ${formatNumber(pct, 2)}% margin.` },
                {
                  label: 'Profit after ad spend',
                  value: show.money(profit),
                  hint: profit >= 0 ? 'The ads pay for themselves at this margin.' : 'The ads cost more than the profit they bring in.',
                },
              ],
              note: 'Gross margin only. Shipping, returns and fixed costs are not counted.',
            },
          ];
        }}
      >
        <CalcField
          id="roas-margin"
          label="Profit margin (%) (optional)"
          value={margin()}
          onInput={setMargin}
          inputMode="decimal"
          placeholder="e.g. 40"
          hint="Gross profit as a share of revenue, before ad costs."
        />
      </AdMetricTool>
      <ToolContent route="roas-calculator" copy={copy} />
    </main>
  );
}
