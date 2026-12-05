/**
 * Stereo to mono and mono to stereo.
 *
 * A stereo mix takes half of each side, so two full-scale sides cannot add up
 * past full scale. Keeping one side is for a recording where only one side has
 * the voice, a common result of a mono mic on a two-channel interface.
 * Surround goes through ffmpeg's standard downmix matrix.
 */
import { AudioJobError } from './format';

export type ChannelMode = 'mix' | 'left' | 'right' | 'stereo';

export function channelFilters(mode: ChannelMode, channels: number | null): string[] {
  if (mode === 'stereo') {
    if (channels === 2) throw new AudioJobError('This file is already stereo.');
    return channels === 1 ? ['pan=stereo|c0=c0|c1=c0'] : ['aformat=channel_layouts=stereo'];
  }
  if (channels === 1) throw new AudioJobError('This file is already mono.');
  if (mode === 'left') return ['pan=mono|c0=FL'];
  if (mode === 'right') return ['pan=mono|c0=FR'];
  return channels === 2 ? ['pan=mono|c0=0.5*c0+0.5*c1'] : ['aformat=channel_layouts=mono'];
}
