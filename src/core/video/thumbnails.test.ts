import { describe, expect, it } from 'vitest';
import { GRIDS, buildThumbnailArgs, cellSize, sheetTimes } from './thumbnails';

describe('sheetTimes', () => {
  it('takes each frame from the middle of its share of the video, never the black first frame or the end', () => {
    expect(sheetTimes(9, 3)).toEqual([1.5, 4.5, 7.5]);
    expect(sheetTimes(2.01, 9)[0]).toBeCloseTo(0.112, 3);
    expect(sheetTimes(2.01, 9)[8]).toBeCloseTo(1.898, 3);
  });
});

describe('GRIDS', () => {
  it('offers 9, 16 and 25 frames', () => {
    expect(GRIDS.map((g) => g.cols * g.rows)).toEqual([9, 16, 25]);
  });
});

describe('cellSize', () => {
  it('fits the sheet in about 1600 px across, in proportion and even', () => {
    expect(cellSize({ width: 1920, height: 1080 }, 5)).toEqual({ width: 320, height: 180 });
    expect(cellSize({ width: 1920, height: 1080 }, 3)).toEqual({ width: 532, height: 300 });
    expect(cellSize({ width: 1080, height: 1920 }, 4)).toEqual({ width: 400, height: 712 });
  });

  it('never enlarges a small video', () => {
    expect(cellSize({ width: 320, height: 240 }, 3)).toEqual({ width: 320, height: 240 });
  });
});

describe('buildThumbnailArgs', () => {
  const args = buildThumbnailArgs({ input: 'in-0.webm', times: [0.5, 1.5], cols: 2, rows: 1, cell: { width: 160, height: 120 } });

  it('seeks each frame on its own input, so nothing between them is decoded', () => {
    expect(args.slice(0, 8)).toEqual(['-ss', '0.5', '-i', 'in-0.webm', '-ss', '1.5', '-i', 'in-0.webm']);
  });

  it('numbers the frames in time order before both outputs, which the encoders need', () => {
    const graph = args[args.indexOf('-filter_complex') + 1]!;
    expect(graph).toBe(
      '[0:v]trim=end_frame=1,setpts=PTS-STARTPTS[f0];' +
        '[1:v]trim=end_frame=1,setpts=PTS-STARTPTS[f1];' +
        '[f0][f1]concat=n=2:v=1:a=0,setpts=N/TB,split=2[s][e];' +
        '[s]scale=160:120,setsar=1,tile=2x1:padding=6:margin=6:color=white[g]',
    );
  });

  it('writes the sheet and every frame at full size, all PNG', () => {
    expect(args.slice(-10)).toEqual(['-map', '[g]', '-frames:v', '1', 'out-sheet.png', '-map', '[e]', '-fps_mode', 'passthrough', 'out-frame-%03d.png']);
    expect(args.join(' ')).not.toMatch(/\.jpg/);
  });
});
