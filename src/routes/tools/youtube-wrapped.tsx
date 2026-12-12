import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { BarList, ExportPicker, ExportStatus, PeriodSelect, Tiles, WhenChart, dateOf, useExport } from '../../components/ExportViewer';
import { Preview } from '../previews/youtube-wrapped';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/youtube-wrapped/copy';

/** YouTube Watch Stats (English only; see src/catalogue). Parsing and totals run in core/exports' worker. */
export default function Tool() {
  useSeo('youtube-wrapped', copy);
  const x = useExport('youtube');
  const [period, setPeriod] = createSignal('all');
  const s = () => x.report()?.summaries[period()] ?? null;

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="youtube-wrapped" preview={Preview}>{copy.heroNote}</ToolHero>
      <div class="mt-8 space-y-6">
        <ExportPicker id="youtube-files" label="Your YouTube history" accept=".zip,.json,.html" busy={x.busy()} onFiles={(f) => { setPeriod('all'); void x.open(f); }}
          hint="watch-history.json or watch-history.html from Google Takeout, or the whole Takeout ZIP. Read on this device; nothing is uploaded." />
        <ExportStatus busy={x.busy()} error={x.error()} />
        <Show when={x.report() && s()}>
          <PeriodSelect years={x.report()!.years} value={period()} onChange={setPeriod} />
          <Tiles items={[
            { label: 'Videos watched', value: s()!.watches.toLocaleString() },
            { label: 'Channels', value: s()!.channels.toLocaleString() },
            { label: 'Since removed', value: s()!.removed.toLocaleString() },
            { label: 'Ads left out', value: period() === 'all' ? s()!.ads.toLocaleString() : '-' },
          ]} />
          <p class="m-0 text-xs text-muted">
            {dateOf(s()!.first)} to {dateOf(s()!.last)}. Counted by plays: the export does not say how long each video was watched.
            <Show when={period() === 'all' && x.report()!.undated}> {x.report()!.undated} watches had a date this page could not read; they count in All time only.</Show>
          </p>
          <div class="grid gap-6 md:grid-cols-2">
            <BarList title="Top channels" testid="top-channels" rows={s()!.topChannels.map((c) => ({ label: c.name, value: c.count, shown: `${c.count}` }))} />
            <BarList title="Most rewatched" testid="top-videos" rows={s()!.topVideos.map((v) => ({ label: <a href={v.url} target="_blank" rel="noopener noreferrer" class="text-fg">{v.title}</a>, sub: v.channel ?? undefined, value: v.count, shown: `${v.count}×` }))} />
          </div>
          <WhenChart hours={s()!.hours} weekdays={s()!.weekdays} unit="Videos" />
        </Show>
      </div>
      <ToolContent route="youtube-wrapped" copy={copy} />
    </main>
  );
}
