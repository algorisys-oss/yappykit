import AudioEditTool from '../../components/AudioEditTool';
import { Preview } from '../previews/reverse-audio';
import copy from '../../catalogue/reverse-audio/copy';
import { buildAudioArgs, channelsFrom, durationFrom, sampleRateFrom } from '@core/audio/format';
import { reverseFilters } from '@core/audio/reverse';

/**
 * Reverse Audio (English only; see src/catalogue).
 *
 * The memory check runs on the engine's stream table, where the sample rate
 * and channel count are known, and refuses with a reason rather than crash.
 */
export default function Tool() {
  return (
    <AudioEditTool
      tool="reverse-audio"
      copy={copy}
      preview={Preview}
      action="Reverse"
      job={(s) => ({
        suffix: '-reversed',
        duration: s.duration,
        build: (input, o) =>
          buildAudioArgs({
            input: input.name,
            ...o,
            filters: reverseFilters(durationFrom(input.lines) ?? s.duration, sampleRateFrom(input.lines), channelsFrom(input.lines)),
          }),
      })}
    />
  );
}
