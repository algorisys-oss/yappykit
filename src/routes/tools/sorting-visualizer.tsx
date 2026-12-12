import { createMemo, createSignal, For, onCleanup } from 'solid-js';
import { Button } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/sorting-visualizer';
import { useSeo } from '../../lib/seo';
import { ALGORITHMS, applyStep, randomArray, sortSteps, type Algorithm, type Step } from '@core/sorting/steps';
import copy from '../../catalogue/sorting-visualizer/copy';

/**
 * Sorting Algorithm Visualizer (English only; see src/catalogue).
 *
 * The algorithm runs first and records every comparison and write; the page
 * then plays the recording, so the totals are known up front and stepping
 * one move at a time is exact.
 */

const ALGO_OPTIONS = (Object.keys(ALGORITHMS) as Algorithm[]).map((k) => ({ value: k, label: ALGORITHMS[k].name }));
const SIZES = [
  { value: '16', label: '16 bars' },
  { value: '40', label: '40 bars' },
  { value: '100', label: '100 bars' },
] as const;
type Size = (typeof SIZES)[number]['value'];
const SPEEDS = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
] as const;
type Speed = (typeof SPEEDS)[number]['value'];
/** Steps per frame at each speed; slow waits several frames per step. */
const RATE: Record<Speed, number> = { slow: 0.1, normal: 1, fast: 6 };

export default function Tool() {
  useSeo('sorting-visualizer', copy);
  const [algo, setAlgo] = createSignal<Algorithm>('quick');
  const [size, setSize] = createSignal<Size>('40');
  const [speed, setSpeed] = createSignal<Speed>('normal');
  const [start, setStart] = createSignal(randomArray(40));
  const [bars, setBars] = createSignal(start());
  const [pos, setPos] = createSignal(0);
  const [playing, setPlaying] = createSignal(false);
  let frame = 0;
  let carry = 0;
  onCleanup(() => cancelAnimationFrame(frame));

  const rec = createMemo(() => sortSteps(algo(), start()));
  const current = (): Step | undefined => rec().steps[pos() - 1];
  const done = () => pos() >= rec().steps.length;
  const [compared, setCompared] = createSignal(0);
  const counts = () => ({ comparisons: compared(), writes: pos() - compared() });

  const stop = () => {
    setPlaying(false);
    cancelAnimationFrame(frame);
  };
  const rewind = (values = start()) => {
    stop();
    setBars([...values]);
    setPos(0);
    setCompared(0);
  };
  const advance = (n: number) => {
    const a = [...bars()];
    let p = pos();
    const steps = rec().steps;
    let c = compared();
    for (let k = 0; k < n && p < steps.length; k++) {
      const s = steps[p++]!;
      if (s.kind === 'compare') c++;
      applyStep(a, s);
    }
    setBars(a);
    setPos(p);
    setCompared(c);
  };
  const loop = () => {
    carry += RATE[speed()];
    const n = Math.floor(carry);
    carry -= n;
    if (n > 0) advance(n);
    if (done()) {
      setPlaying(false);
      return;
    }
    frame = requestAnimationFrame(loop);
  };
  const play = () => {
    if (done()) rewind();
    setPlaying(true);
    carry = 1;
    frame = requestAnimationFrame(loop);
  };
  const shuffle = (n = Number(size())) => {
    const values = randomArray(n);
    setStart(values);
    rewind(values);
  };

  const colour = (i: number) => {
    const s = current();
    if (done()) return 'var(--zen-color-success)';
    if (!s) return 'var(--zen-color-muted-fg)';
    if (s.kind === 'compare' && (s.i === i || s.j === i)) return 'var(--zen-color-primary)';
    if ((s.kind === 'swap' && (s.i === i || s.j === i)) || (s.kind === 'set' && s.i === i)) return 'var(--zen-color-warning)';
    return 'var(--zen-color-muted-fg)';
  };

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="sorting-visualizer" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-5">
        <Pills label="Algorithm" options={ALGO_OPTIONS} value={algo()} onChange={(a) => { setAlgo(a); rewind(); }} />
        <svg viewBox={`0 0 ${bars().length} 100`} preserveAspectRatio="none" class="block h-64 w-full rounded border border-border bg-bg" role="img" aria-label={`${bars().length} bars being sorted by ${ALGORITHMS[algo()].name}`}>
          <For each={bars()}>{(v, i) => <rect x={i() + 0.1} y={100 - v} width="0.8" height={v} fill={colour(i())} />}</For>
        </svg>
        <p class="m-0 text-sm text-fg" role="status">
          {ALGORITHMS[algo()].name}, {ALGORITHMS[algo()].complexity}: {counts().comparisons.toLocaleString('en')} of {rec().comparisons.toLocaleString('en')} comparisons, {counts().writes.toLocaleString('en')} of {rec().writes.toLocaleString('en')} moves{done() ? '. Sorted.' : '.'}
        </p>
        <p class="m-0 flex flex-wrap gap-4 text-xs text-muted" aria-hidden="true">
          <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-accent align-middle" />Comparing</span>
          <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-warning align-middle" />Moving</span>
          <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-success align-middle" />Sorted</span>
        </p>
        <div class="flex flex-wrap gap-2">
          <Button onClick={() => (playing() ? stop() : play())}>{playing() ? 'Pause' : done() ? 'Play again' : pos() > 0 ? 'Resume' : 'Play'}</Button>
          <button type="button" disabled={playing() || done()} onClick={() => advance(1)} class="inline-flex min-h-10 items-center rounded border border-border bg-transparent px-3 text-sm text-fg hover:border-accent disabled:opacity-50">
            One step
          </button>
          <button type="button" onClick={() => shuffle()} class="inline-flex min-h-10 items-center rounded border border-border bg-transparent px-3 text-sm text-fg hover:border-accent">
            New random bars
          </button>
        </div>
        <div class="flex flex-wrap gap-x-8 gap-y-4">
          <Pills label="Bars" options={SIZES} value={size()} onChange={(s) => { setSize(s); shuffle(Number(s)); }} />
          <Pills label="Speed" options={SPEEDS} value={speed()} onChange={setSpeed} />
        </div>
      </div>
      <ToolContent route="sorting-visualizer" copy={copy} />
    </main>
  );
}
