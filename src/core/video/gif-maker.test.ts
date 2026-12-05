import { describe, expect, it } from 'vitest';
import { GIF_SIZES, buildGifMakerArgs, gifCanvas, loopArg } from './gif-maker';

describe('gifCanvas', () => {
  it('fits the first picture inside the chosen long side, in proportion', () => {
    expect(gifCanvas({ width: 4000, height: 3000 }, 480)).toEqual({ width: 480, height: 360 });
    expect(gifCanvas({ width: 1080, height: 1920 }, 320)).toEqual({ width: 180, height: 320 });
  });

  it('never enlarges a small picture', () => {
    expect(gifCanvas({ width: 64, height: 48 }, 640)).toEqual({ width: 64, height: 48 });
  });

  it('offers sizes people pick for chat, a page and a slide', () => {
    expect(GIF_SIZES.map((s) => s.long)).toEqual([320, 480, 640, 1000]);
  });
});

describe('loopArg', () => {
  it("speaks the GIF muxer's language: 0 forever, -1 once, N extra plays", () => {
    expect(loopArg('forever')).toBe('0');
    expect(loopArg('once')).toBe('-1');
    expect(loopArg('three')).toBe('2');
  });
});

describe('buildGifMakerArgs', () => {
  const args = buildGifMakerArgs({ inputs: ['in-0.png', 'in-1.jpg'], canvas: { width: 64, height: 48 }, delaySec: 0.5, loop: 'forever' });
  const graph = args[args.indexOf('-filter_complex') + 1]!;

  it('reads each picture once', () => {
    expect(args.slice(0, 4)).toEqual(['-i', 'in-0.png', '-i', 'in-1.jpg']);
  });

  it('fits every picture to the canvas, centred and flattened onto white', () => {
    // Laid over a white frame rather than padded, so a transparent PNG loses
    // its see-through pixels too, instead of showing the frame before it.
    expect(graph).toContain(
      '[1:v]trim=end_frame=1,scale=64:48:force_original_aspect_ratio=decrease:flags=lanczos[s1];' +
        'color=c=white:s=64x48,trim=end_frame=1[b1];[b1][s1]overlay=(W-w)/2:(H-h)/2,setsar=1[f1];',
    );
  });

  it('stamps each frame its delay in hundredths, and keeps those timestamps', () => {
    expect(graph).toContain('[f0][f1]concat=n=2:v=1:a=0,settb=1/100,setpts=N*50,');
    const at = args.indexOf('-enc_time_base');
    expect(args.slice(at, at + 4)).toEqual(['-enc_time_base', '1/100', '-fps_mode', 'passthrough']);
  });

  it('builds one palette from all the pictures', () => {
    expect(graph).toContain('palettegen=stats_mode=full');
    expect(graph).toContain('paletteuse=dither=sierra2_4a');
  });

  it('ends with the loop and the output', () => {
    expect(args.slice(-3)).toEqual(['-loop', '0', 'out-anim.gif']);
  });
});
