import ToolHero from '../../components/ToolHero';
import AdMetricTool from '../../components/AdMetricTool';
import { Preview } from '../previews/cpm-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/cpm-calculator/copy';

/** CPM Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('cpm-calculator', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <AdMetricTool
        id="cpm"
        metric="cpm"
        modes={{ rate: 'CPM', amount: 'Budget', count: 'Impressions' }}
        kinds={{ rate: 'money', amount: 'money', count: 'count' }}
        defaults={{ rate: '5', amount: '250', count: '50,000' }}
        hints={{ rate: 'The CPM: what 1,000 impressions cost.' }}
        note="CPM is the price of 1,000 impressions, an average over the whole period."
      />
      <ToolContent route="cpm-calculator" copy={copy} />
    </main>
  );
}
