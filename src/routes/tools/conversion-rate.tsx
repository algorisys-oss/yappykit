import ToolHero from '../../components/ToolHero';
import AdMetricTool from '../../components/AdMetricTool';
import { Preview } from '../previews/conversion-rate';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/conversion-rate/copy';

/** Conversion Rate Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('conversion-rate', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <AdMetricTool
        id="conversion"
        metric="conversion"
        modes={{ rate: 'Rate', amount: 'Conversions', count: 'Visitors' }}
        kinds={{ rate: 'percent', amount: 'count', count: 'count' }}
        defaults={{ rate: '3', amount: '45', count: '1,800' }}
        hints={{
          amount: 'Sales, sign-ups or whatever counts as the goal.',
          count: 'Visitors or sessions, whichever your analytics reports.',
        }}
        note="Count visitors and conversions over the same dates and from the same source."
        more={(v) =>
          v.amount > v.count
            ? [
                {
                  label: 'Check',
                  value: 'More conversions than visitors',
                  hint: 'Possible when one visitor converts twice. If not, the two numbers come from different reports.',
                },
              ]
            : []
        }
      />
      <ToolContent route="conversion-rate" copy={copy} />
    </main>
  );
}
