import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { BarList, ExportPicker, ExportStatus, PeriodSelect, Tiles, WhenChart, dateOf, spoken, useExport } from '../../components/ExportViewer';
import { Preview } from '../previews/spotify-wrapped';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/spotify-wrapped/copy';

/** Spotify Wrapped (Any Time) (English only; see src/catalogue). Parsing and totals run in core/exports' worker. */
export default function Tool() {
  useSeo('spotify-wrapped', copy);
  const x = useExport('spotify');
  const [period, setPeriod] = createSignal('all');
  const s = () => x.report()?.summaries[period()] ?? null;

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="spotify-wrapped" preview={Preview}>{copy.heroNote}</ToolHero>
      <div class="mt-8 space-y-6">
        <ExportPicker id="spotify-files" label="Your Spotify data" accept=".zip,.json" busy={x.busy()} onFiles={(f) => { setPeriod('all'); void x.open(f); }}
          hint="The ZIP Spotify emailed you, or the StreamingHistory files from it. Read on this device; nothing is uploaded." />
        <ExportStatus busy={x.busy()} error={x.error()} />
        <Show when={x.report() && s()}>
          <PeriodSelect years={x.report()!.years} value={period()} onChange={setPeriod} />
          <Tiles items={[
            { label: 'Music', value: spoken(s()!.ms - s()!.podcastMs) },
            { label: 'Plays (30 s or more)', value: s()!.plays.toLocaleString() },
            { label: 'Artists', value: s()!.artists.toLocaleString() },
            { label: 'Podcasts', value: spoken(s()!.podcastMs) },
          ]} />
          <p class="m-0 text-xs text-muted">{dateOf(s()!.first)} to {dateOf(s()!.last)}. Ranked by time listened.</p>
          <div class="grid gap-6 md:grid-cols-2">
            <BarList title="Top artists" testid="top-artists" rows={s()!.topArtists.map((a) => ({ label: a.name, value: a.ms, shown: spoken(a.ms) }))} />
            <BarList title="Top songs" testid="top-tracks" rows={s()!.topTracks.map((t) => ({ label: t.name, sub: t.artist, value: t.ms, shown: spoken(t.ms) }))} />
          </div>
          <WhenChart hours={s()!.hours} weekdays={s()!.weekdays} unit="Listening" />
          <Show when={s()!.topShows.length}>
            <BarList title="Top podcasts" rows={s()!.topShows.map((p) => ({ label: p.name, value: p.ms, shown: spoken(p.ms) }))} />
          </Show>
        </Show>
      </div>
      <ToolContent route="spotify-wrapped" copy={copy} />
    </main>
  );
}
