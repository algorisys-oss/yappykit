import { createMemo, createSignal, For, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { BarList, ExportPicker, ExportStatus, PeriodSelect, Tiles, WhenChart, dateOf, spoken, useExport } from '../../components/ExportViewer';
import { download } from '../../components/DesignControls';
import { Preview } from '../previews/maps-timeline-viewer';
import { useSeo } from '../../lib/seo';
import { haversine, type TimelineReport, type TimelineSummary } from '@core/exports/timeline';
import copy from '../../catalogue/maps-timeline-viewer/copy';

/**
 * Google Maps Timeline Viewer (English only; see src/catalogue).
 *
 * The map is the paths alone, drawn as SVG: no tiles and no place lookups,
 * since either would send every coordinate to a server. Parsing runs in the
 * core/exports worker.
 */
const km = (m: number) => {
  const k = m / 1000;
  return `${k.toLocaleString('en', { maximumFractionDigits: k < 10 ? 1 : 0 })} km`;
};

type Zoom = 'all' | 'home';
const HOME_KM = 50;
const W = 800, H = 520, PAD = 16;

function TraceMap(props: { trace: TimelineSummary['trace']; home: TimelineReport['home']; zoom: Zoom }) {
  let svg!: SVGSVGElement;
  const view = createMemo(() => {
    const { lines, stops } = props.trace;
    const home = props.home;
    const near = (lat: number, lng: number) => props.zoom === 'all' || !home || haversine(home.lat, home.lng, lat, lng) / 1000 <= HOME_KM;
    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    const grow = (lat: number, lng: number) => {
      if (!near(lat, lng)) return;
      minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng); maxLng = Math.max(maxLng, lng);
    };
    for (const l of lines) for (let i = 0; i < l.length; i += 2) grow(l[i]!, l[i + 1]!);
    for (let i = 0; i < stops.length; i += 2) grow(stops[i]!, stops[i + 1]!);
    if (!Number.isFinite(minLat)) return null;
    // Equirectangular, squeezed by the cosine of the middle latitude so a city is not stretched sideways.
    const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
    const spanX = Math.max(1e-4, (maxLng - minLng) * k), spanY = Math.max(1e-4, maxLat - minLat);
    const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
    const ox = (W - spanX * scale) / 2, oy = (H - spanY * scale) / 2;
    const x = (lng: number) => ox + (lng - minLng) * k * scale;
    const y = (lat: number) => oy + (maxLat - lat) * scale;
    const paths = lines.map((l) => {
      let d = '';
      for (let i = 0; i < l.length; i += 2) d += `${i ? 'L' : 'M'}${x(l[i + 1]!).toFixed(1)} ${y(l[i]!).toFixed(1)}`;
      return d;
    });
    const dots: [number, number][] = [];
    for (let i = 0; i < stops.length; i += 2) dots.push([x(stops[i + 1]!), y(stops[i]!)]);
    return { paths, dots, home: home ? [x(home.lng), y(home.lat)] as const : null };
  });

  const save = () => {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const style = getComputedStyle(svg);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.style.color = style.color;
    clone.querySelectorAll('[stroke="currentColor"]').forEach((n) => n.setAttribute('stroke', style.color));
    clone.querySelectorAll('[fill="currentColor"]').forEach((n) => n.setAttribute('fill', style.color));
    download(clone.outerHTML, 'my-timeline.svg', 'image/svg+xml');
  };

  return (
    <Show when={view()} fallback={<p class="text-sm text-muted">No paths to draw for this period.</p>}>
      {(v) => (
        <div class="space-y-2">
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} class="block w-full rounded border border-border bg-surface text-accent" role="img" aria-label="Your paths, drawn without a map" data-testid="trace">
            <g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" opacity="0.55">
              <For each={v().paths}>{(d) => <path d={d} vector-effect="non-scaling-stroke" />}</For>
            </g>
            <g fill="currentColor">
              <For each={v().dots}>{([cx, cy]) => <circle cx={cx} cy={cy} r="1.8" />}</For>
            </g>
            <Show when={v().home}>
              {(h) => <circle cx={h()[0]} cy={h()[1]} r="6" fill="none" stroke="currentColor" stroke-width="2.5" />}
            </Show>
          </svg>
          <Button variant="outline" size="sm" onClick={save}>Download map (SVG)</Button>
        </div>
      )}
    </Show>
  );
}

export default function Tool() {
  useSeo('maps-timeline-viewer', copy);
  const x = useExport('timeline');
  const [period, setPeriod] = createSignal('all');
  const [zoom, setZoom] = createSignal<Zoom>('all');
  const s = () => x.report()?.summaries[period()] ?? null;

  return (
    <main class="mx-auto max-w-4xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="maps-timeline-viewer" preview={Preview}>{copy.heroNote}</ToolHero>
      <div class="mt-8 space-y-6">
        <ExportPicker id="timeline-files" label="Your location history" accept=".zip,.json" busy={x.busy()} onFiles={(f) => { setPeriod('all'); void x.open(f); }}
          hint="Timeline.json exported from Google Maps on your phone, or a Takeout ZIP with Location History. Read on this device; no map service sees it." />
        <ExportStatus busy={x.busy()} error={x.error()} />
        <Show when={x.report() && s()}>
          <PeriodSelect years={x.report()!.years} value={period()} onChange={setPeriod} />
          <Show when={x.report()!.source === 'records'}>
            <p class="m-0 rounded border border-border bg-surface p-3 text-sm">This export has raw points only (Records.json), so there are no trips or places to count. The map and the days still work. For trips and places, use Timeline.json from your phone, or Semantic Location History from an older Takeout.</p>
          </Show>
          <Tiles items={[
            { label: 'Distance travelled', value: km(s()!.meters) },
            { label: 'Days recorded', value: s()!.days.toLocaleString() },
            { label: 'Places', value: s()!.places.toLocaleString() },
            { label: 'Farthest from home', value: s()!.farthest ? km(s()!.farthest!.km * 1000) : '-' },
          ]} />
          <p class="m-0 text-xs text-muted">
            {dateOf(s()!.first)} to {dateOf(s()!.last)}.
            <Show when={s()!.farthest}> Farthest: {s()!.farthest!.label}.</Show>
          </p>
          <div>
            <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
              <h2 class="m-0 text-base font-semibold">Where you went</h2>
              <Show when={x.report()!.home}>
                <SegmentedControl aria-label="Map area" value={zoom()} onChange={(v: string) => setZoom(v as Zoom)} options={[{ value: 'all', label: 'Everywhere' }, { value: 'home', label: `Within ${HOME_KM} km of home` }]} />
              </Show>
            </div>
            <TraceMap trace={s()!.trace} home={x.report()!.home} zoom={zoom()} />
            <p class="mt-2 mb-0 text-xs text-muted">Your paths alone, with no map underneath: map tiles would tell a map server every place you have been. The ring is home.</p>
          </div>
          <Show when={s()!.modes.length}>
            <div class="grid gap-6 md:grid-cols-2">
              <BarList title="How you got around" testid="modes" rows={s()!.modes.map((m) => ({ label: m.name, sub: spoken(m.ms), value: m.meters, shown: km(m.meters) }))} />
              <BarList title="Where you spent time" testid="places" rows={s()!.topPlaces.map((p) => ({ label: p.name, sub: p.sub ?? (p.visits > 1 ? `${p.visits} visits` : undefined), value: p.ms, shown: spoken(p.ms) }))} />
            </div>
            <WhenChart hours={s()!.hours} weekdays={s()!.weekdays} unit="On the move" />
          </Show>
        </Show>
      </div>
      <ToolContent route="maps-timeline-viewer" copy={copy} />
    </main>
  );
}
