import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import VideoJobTool, { type VideoSource } from '../../components/VideoJobTool';
import { Preview } from '../previews/video-thumbnails';
import { GRIDS, buildThumbnailArgs, cellSize, sheetTimes } from '@core/video/thumbnails';
import { pictureSize } from '@core/video/resize';
import { frameFileName } from '@core/video/frame';
import { outputName } from '@core/video/audio';
import { buildZip, type ZipItem } from '@core/archive/zip-build';
import { runOnce, workerOrNull } from '@core/workers/once';
import copy from '../../catalogue/video-thumbnails/copy';

/**
 * Video Thumbnails (English only; see src/catalogue).
 *
 * One engine run writes the contact sheet and every frame at full size; the
 * frames are then zipped by the ZIP creator's worker, store only, since PNGs
 * do not compress further.
 */

type GridId = '3' | '4' | '5';
const OPTIONS: { value: GridId; label: string }[] = GRIDS.map((g) => ({ value: `${g.cols}` as GridId, label: `${g.cols * g.rows} frames` }));

async function zipFrames(items: ZipItem[]): Promise<Blob> {
  const make = workerOrNull(() => new Worker(new URL('../../core/archive/zip-build.worker.ts', import.meta.url), { type: 'module' }));
  const bytes = await runOnce<ZipItem[], Uint8Array>(make, items, { fallback: buildZip });
  return new Blob([bytes as BlobPart], { type: 'application/zip' });
}

export default function Tool() {
  const [grid, setGrid] = createSignal<GridId>('3');
  const cols = () => Number(grid());

  return (
    <VideoJobTool
      tool="video-thumbnails"
      copy={copy}
      preview={Preview}
      id="video-thumbnails"
      choice={grid}
      options={() => (
        <div>
          <p class="mb-2 text-sm font-medium">How many frames</p>
          <SegmentedControl aria-label="How many frames" options={OPTIONS} value={grid()} onChange={setGrid} />
        </div>
      )}
      action={(s: VideoSource) => ({
        label: 'Make contact sheet',
        blocked: s.info.durationSec && s.info.durationSec > 0 ? undefined : 'The engine could not read how long this video is, so it cannot spread frames across it.',
      })}
      job={(s) => {
        const n = cols();
        const times = sheetTimes(s.info.durationSec!, n * n);
        const cell = cellSize(pictureSize(s.info.video!), n);
        return {
          build: (inputs) => buildThumbnailArgs({ input: inputs[0]!.name, times, cols: n, rows: n, cell }),
          finish: async (outs) => {
            const sheet = outs.find((o) => o.name === 'out-sheet.png')!;
            const frames = outs.filter((o) => o.name.startsWith('out-frame-'));
            const zip = await zipFrames(
              frames.map((f, i) => ({ path: frameFileName(s.name, times[i] ?? 0, 'png'), file: new Blob([f.bytes as BlobPart], { type: 'image/png' }) })),
            );
            return {
              show: 'image',
              note: `${frames.length} frames, one every ${(s.info.durationSec! / (n * n)).toFixed(1)} s. The sheet is ${n * cell.width + (n + 1) * 6} px wide; the frames in the ZIP are full size and named by their time in the video.`,
              files: [
                { blob: new Blob([sheet.bytes as BlobPart], { type: 'image/png' }), name: outputName(s.name, '-contact-sheet', 'png'), label: 'contact sheet' },
                { blob: zip, name: outputName(s.name, '-frames', 'zip'), label: 'frames as ZIP' },
              ],
            };
          },
        };
      }}
    />
  );
}
