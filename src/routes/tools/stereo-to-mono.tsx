import { createSignal } from 'solid-js';
import AudioEditTool, { Choice } from '../../components/AudioEditTool';
import { Preview } from '../previews/stereo-to-mono';
import copy from '../../catalogue/stereo-to-mono/copy';
import { buildAudioArgs, channelsFrom } from '@core/audio/format';
import { channelFilters, type ChannelMode } from '@core/audio/channels';

/**
 * Stereo to Mono, and back (English only; see src/catalogue).
 *
 * Both directions on one page, because the question is the same: how many
 * channels should this file have. Whether the file already has them is only
 * known once the engine has read it, and then it says so.
 */
const MODES: ReadonlyArray<{ value: ChannelMode; label: string; note: string }> = [
  { value: 'mix', label: 'Mix to mono', note: 'Both sides are mixed at half each, so nothing on either side is lost and the mix cannot clip.' },
  { value: 'left', label: 'Left side only', note: 'Keeps only the left side. Use it when the voice is on the left and the right is empty or noise.' },
  { value: 'right', label: 'Right side only', note: 'Keeps only the right side. Use it when the voice is on the right and the left is empty or noise.' },
  { value: 'stereo', label: 'Mono to stereo', note: 'The one channel is copied to both sides. It plays in both ears; it does not add any width.' },
];

export default function Tool() {
  const [mode, setMode] = createSignal<ChannelMode>('mix');
  const note = () => MODES.find((m) => m.value === mode())!.note;

  return (
    <AudioEditTool
      tool="stereo-to-mono"
      copy={copy}
      preview={Preview}
      action="Convert channels"
      controls={() => (
        <div class="space-y-2">
          <Choice label="What should it become?" options={MODES} value={mode()} onChange={setMode} />
          <p class="m-0 text-xs text-muted">{note()}</p>
        </div>
      )}
      job={(s) => {
        const m = mode();
        return {
          suffix: m === 'stereo' ? '-stereo' : m === 'mix' ? '-mono' : `-${m}`,
          duration: s.duration,
          build: (input, o) => buildAudioArgs({ input: input.name, ...o, filters: channelFilters(m, channelsFrom(input.lines)) }),
        };
      }}
    />
  );
}
