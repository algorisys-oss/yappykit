import ToolHero from '../../components/ToolHero';
import AdMetricTool from '../../components/AdMetricTool';
import { Preview } from '../previews/ctr-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/ctr-calculator/copy';

/** CTR Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('ctr-calculator', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <AdMetricTool
        id="ctr"
        metric="ctr"
        modes={{ rate: 'CTR', amount: 'Clicks', count: 'Impressions' }}
        kinds={{ rate: 'percent', amount: 'count', count: 'count' }}
        defaults={{ rate: '2', amount: '150', count: '12,000' }}
        hints={{ count: 'How many times the ad, result or email link was shown.' }}
        note="CTR is clicks divided by impressions. Take both from the same report and the same dates."
        more={(v) =>
          v.amount > v.count
            ? [
                {
                  label: 'Check',
                  value: 'More clicks than impressions',
                  hint: 'Some platforms count repeat clicks on one impression. Check both numbers come from the same report.',
                },
              ]
            : []
        }
      />
      <ToolContent route="ctr-calculator" copy={copy} />
    </main>
  );
}
