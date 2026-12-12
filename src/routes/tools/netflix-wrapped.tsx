import { createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { BarList, ExportPicker, ExportStatus, PeriodSelect, Tiles, WhenChart, dateOf, spoken, useExport } from '../../components/ExportViewer';
import { Preview } from '../previews/netflix-wrapped';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/netflix-wrapped/copy';

/** Netflix Viewing Stats (English only; see src/catalogue). Parsing and totals run in core/exports' worker. */
export default function Tool() {
  useSeo('netflix-wrapped', copy);
  const x = useExport('netflix');
  const [period, setPeriod] = createSignal('all');
  const [profile, setProfile] = createSignal('all');
  const s = () => x.report()?.summaries[`${profile()}|${period()}`] ?? null;

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="netflix-wrapped" preview={Preview}>{copy.heroNote}</ToolHero>
      <div class="mt-8 space-y-6">
        <ExportPicker id="netflix-files" label="Your Netflix data" accept=".zip,.csv" busy={x.busy()} onFiles={(f) => { setPeriod('all'); setProfile('all'); void x.open(f); }}
          hint="ViewingActivity.csv, or the whole ZIP Netflix sent you. Read on this device; nothing is uploaded." />
        <ExportStatus busy={x.busy()} error={x.error()} />
        <Show when={x.report()}>
          <PeriodSelect years={x.report()!.years} value={period()} onChange={setPeriod} extra={
            <div>
              <label class="mb-1 block text-sm font-medium" for="netflix-profile">Profile</label>
              <select id="netflix-profile" value={profile()} onChange={(e) => setProfile(e.currentTarget.value)} class="box-border min-h-11 rounded border border-border bg-bg px-3 text-sm text-fg">
                <option value="all">Everyone</option>
                <For each={x.report()!.profiles}>{(p) => <option value={p}>{p}</option>}</For>
              </select>
            </div>
          } />
          <Show when={s()} fallback={<p class="text-sm text-muted">This profile watched nothing in that period.</p>}>
            <Tiles items={[
              { label: 'Time watched', value: spoken(s()!.seconds * 1000) },
              { label: 'Plays', value: s()!.views.toLocaleString() },
              { label: 'Shows and films', value: s()!.shows.toLocaleString() },
              { label: 'Main device', value: s()!.devices[0]?.name ?? '' },
            ]} />
            <p class="m-0 text-xs text-muted">{dateOf(s()!.first)} to {dateOf(s()!.last)}. Trailers and previews that play by themselves are left out.</p>
            <BarList title="Most watched" testid="top-shows" rows={s()!.topShows.map((t) => ({ label: t.name, sub: t.views > 1 ? `${t.views} plays` : undefined, value: t.seconds, shown: spoken(t.seconds * 1000) }))} />
            <WhenChart hours={s()!.hours} weekdays={s()!.weekdays} unit="Watching" />
            <BarList title="Devices" rows={s()!.devices.map((d) => ({ label: d.name, value: d.seconds, shown: spoken(d.seconds * 1000) }))} />
          </Show>
        </Show>
      </div>
      <ToolContent route="netflix-wrapped" copy={copy} />
    </main>
  );
}
