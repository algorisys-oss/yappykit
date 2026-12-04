import ToolHero from '../../components/ToolHero';
import AdMetricTool from '../../components/AdMetricTool';
import { Preview } from '../previews/cpc-calculator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/cpc-calculator/copy';

/** CPC Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('cpc-calculator', copy);
  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <AdMetricTool
        id="cpc"
        metric="cpc"
        modes={{ rate: 'CPC', amount: 'Budget', count: 'Clicks' }}
        kinds={{ rate: 'money', amount: 'money', count: 'count' }}
        defaults={{ rate: '1.25', amount: '500', count: '400' }}
        hints={{ amount: 'What the ads cost over the period, from the ad platform.' }}
        note="An average over every click. Real auctions charge each click a different price."
      />
      <ToolContent route="cpc-calculator" copy={copy} />
    </main>
  );
}
