import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/utm-builder';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { buildUtmUrl, readUtm, type UtmFields } from '@core/url/utm';
import copy from '../../catalogue/utm-builder/copy';

type Mode = 'build' | 'read';

const MODES: ReadonlyArray<{ value: Mode; label: string }> = [
  { value: 'build', label: 'Build a link' },
  { value: 'read', label: 'Read a link' },
];

const FIELDS: ReadonlyArray<{ field: keyof UtmFields; label: string; placeholder: string; hint: string }> = [
  { field: 'source', label: 'Campaign source', placeholder: 'newsletter', hint: 'Where the visit comes from: google, facebook, newsletter.' },
  { field: 'medium', label: 'Campaign medium', placeholder: 'email', hint: 'The kind of traffic: cpc, email, social, banner.' },
  { field: 'campaign', label: 'Campaign name', placeholder: 'spring_sale', hint: 'The promotion or launch this link belongs to.' },
  { field: 'term', label: 'Campaign term (optional)', placeholder: 'running shoes', hint: 'Mostly for paid search: the keyword you bid on.' },
  { field: 'content', label: 'Campaign content (optional)', placeholder: 'header_link', hint: 'Tells apart two links in the same ad or email.' },
];

/** UTM Builder (English only; see src/catalogue). */
export default function Tool() {
  useSeo('utm-builder', copy);
  const [mode, setMode] = createSignal<Mode>('build');
  const [base, setBase] = createSignal('https://example.com/shoes');
  const [fields, setFields] = createSignal<UtmFields>({ source: 'newsletter', medium: 'email', campaign: 'spring_sale', term: '', content: '' });
  const [link, setLink] = createSignal('');

  function compute(): CalcSection[] | null {
    if (mode() === 'build') {
      const r = buildUtmUrl(base(), fields());
      return [
        {
          rows: [
            {
              label: 'Campaign URL',
              value: r.url,
              ...(r.assumedScheme ? { hint: 'No http:// or https:// was typed, so https:// was put in front.' } : {}),
            },
            ...r.warnings.map((w) => ({ label: 'Check', value: w })),
          ],
          note: 'Any utm_ tags the link already had are replaced. Other parameters and the #fragment stay as they were.',
        },
      ];
    }
    if (link().trim() === '') return null;
    const r = readUtm(link());
    if (r.tags.length === 0) return [{ rows: [{ label: 'UTM tags', value: 'None', hint: 'This link carries no utm_ parameters.' }] }];
    return [
      {
        rows: [
          ...r.tags.map((t) => ({ label: t.key, value: t.value === '' ? '(empty)' : t.value })),
          { label: 'Link without UTM tags', value: r.clean },
        ],
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="utm" compute={compute} empty="Paste a link to see its UTM tags.">
        <CalcModes label="What do you want to do?" value={mode()} onChange={setMode} options={MODES} />
        <Show
          when={mode() === 'build'}
          fallback={
            <CalcField id="utm-read" label="Campaign link" value={link()} onInput={setLink} inputMode="url" placeholder="https://example.com/?utm_source=..." />
          }
        >
          <CalcField id="utm-base" label="Website URL" value={base()} onInput={setBase} inputMode="url" placeholder="https://example.com/page" />
          <div class="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <CalcField
                id={`utm-${f.field}`}
                label={f.label}
                value={fields()[f.field]}
                onInput={(value) => setFields((all) => ({ ...all, [f.field]: value }))}
                placeholder={f.placeholder}
                hint={f.hint}
              />
            ))}
          </div>
        </Show>
      </CalcTool>
      <ToolContent route="utm-builder" copy={copy} />
    </main>
  );
}
