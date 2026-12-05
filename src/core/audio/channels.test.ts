import { describe, it, expect } from 'vitest';
import { channelFilters } from './channels';
import { AudioJobError } from './format';

describe('channelFilters', () => {
  it('mixes stereo to mono at half each, so it cannot clip', () => {
    expect(channelFilters('mix', 2)).toEqual(['pan=mono|c0=0.5*c0+0.5*c1']);
  });
  it('keeps one side', () => {
    expect(channelFilters('left', 2)).toEqual(['pan=mono|c0=FL']);
    expect(channelFilters('right', 2)).toEqual(['pan=mono|c0=FR']);
  });
  it('downmixes surround with the standard matrix', () => {
    expect(channelFilters('mix', 6)).toEqual(['aformat=channel_layouts=mono']);
    expect(channelFilters('stereo', 6)).toEqual(['aformat=channel_layouts=stereo']);
  });
  it('copies mono into both sides', () => {
    expect(channelFilters('stereo', 1)).toEqual(['pan=stereo|c0=c0|c1=c0']);
  });
  it('says so when the file already is what was asked', () => {
    expect(() => channelFilters('mix', 1)).toThrow(AudioJobError);
    expect(() => channelFilters('left', 1)).toThrow(/already mono/);
    expect(() => channelFilters('stereo', 2)).toThrow(/already stereo/);
  });
});
