import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcRow, type CalcSection } from '../../components/CalcTool';
import { UserAgentPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseUserAgent, type DeviceType } from '@core/useragent/parse';
import copy from '../../catalogue/user-agent/copy';

const DEVICE: Record<DeviceType, string> = {
  desktop: 'Desktop or laptop',
  mobile: 'Phone',
  tablet: 'Tablet',
  bot: 'Crawler, bot or script',
  unknown: 'Unknown',
};

/** The Chromium client hints, where the browser has them. Not in every TS lib yet. */
interface UaData {
  brands?: { brand: string; version: string }[];
  mobile?: boolean;
  platform?: string;
}

const own = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent);

/** What this browser says about itself beyond the string. Read here, never sent. */
function browserRows(): CalcRow[] {
  const rows: CalcRow[] = [];
  const data = (navigator as Navigator & { userAgentData?: UaData }).userAgentData;
  if (data) {
    // "Not A;Brand" entries are deliberate noise that stops sites matching the list exactly.
    const brands = (data.brands ?? []).filter((b) => !/not.?a.?brand/i.test(b.brand));
    rows.push({ label: 'Brands', value: brands.map((b) => `${b.brand} ${b.version}`).join(', ') || 'None' });
    rows.push({ label: 'Platform', value: data.platform || 'Not given' });
    rows.push({ label: 'Says it is mobile', value: data.mobile ? 'Yes' : 'No' });
  } else {
    rows.push({ label: 'Client hints', value: 'Not offered', hint: 'Only Chromium browsers (Chrome, Edge, Opera) offer navigator.userAgentData.' });
  }
  const touch = navigator.maxTouchPoints ?? 0;
  rows.push({
    label: 'Touch points',
    value: String(touch),
    hint: /Macintosh/.test(navigator.userAgent) && touch > 1 ? 'A Mac has no touch screen, so this is almost certainly an iPad.' : undefined,
  });
  rows.push({ label: 'Screen', value: `${screen.width} × ${screen.height} at ${window.devicePixelRatio}x` });
  rows.push({ label: 'Window', value: `${window.innerWidth} × ${window.innerHeight}` });
  rows.push({ label: 'Languages', value: (navigator.languages ?? [navigator.language]).join(', ') });
  rows.push({ label: 'Time zone', value: Intl.DateTimeFormat().resolvedOptions().timeZone });
  return rows;
}

/** User-Agent Inspector (English only; see src/catalogue). */
export default function Tool() {
  useSeo('user-agent', copy);
  const [input, setInput] = createSignal(own());

  function compute(): CalcSection[] | null {
    if (input().trim() === '') return null;
    const r = parseUserAgent(input());
    const sections: CalcSection[] = [
      {
        title: 'What the string says',
        rows: [
          { label: 'Browser', value: r.browser.name },
          { label: 'Browser version', value: r.browser.version || 'Not given' },
          { label: 'Engine', value: r.engine.name ? `${r.engine.name} ${r.engine.version}`.trim() : 'Not given' },
          { label: 'Operating system', value: r.os.name ? `${r.os.name} ${r.os.version}`.trim() : 'Not given' },
          { label: 'Device type', value: DEVICE[r.device] },
          ...(r.model ? [{ label: 'Device model', value: r.model }] : []),
        ],
        note: r.notes.length ? r.notes.join(' ') : undefined,
      },
    ];
    if (input().trim() === own().trim() && own() !== '') {
      sections.push({
        title: 'What your browser reports besides the string',
        rows: browserRows(),
        note: 'Read from this browser on this page. None of it is sent anywhere.',
      });
    }
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="user-agent" preview={UserAgentPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="user-agent" compute={compute} empty="Paste a user-agent string, or use your own.">
        <CalcField
          id="user-agent-input"
          label="User-agent string"
          value={input()}
          onInput={setInput}
          hint="Filled in with your own browser's string. It is read on this page and never sent anywhere."
        />
        <Show when={input() !== own()}>
          <button
            type="button"
            onClick={() => setInput(own())}
            class="inline-flex min-h-11 items-center rounded border border-border bg-transparent px-3 text-sm font-medium text-fg transition hover:border-accent"
          >
            Use my browser's string
          </button>
        </Show>
      </CalcTool>
      <ToolContent route="user-agent" copy={copy} />
    </main>
  );
}
