import { createSignal } from 'solid-js';
import AudioEditTool from '../../components/AudioEditTool';
import { GhostButton, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/audio-trimmer';
import copy from '../../catalogue/audio-trimmer/copy';
import { buildAudioArgs } from '@core/audio/format';
import { clampTrim } from '@core/audio/trim';
import { formatTimecode, parseTimecode } from '@core/video/trim';

/**
 * Audio Trimmer (English only; see src/catalogue).
 *
 * A start and an end, typed or taken from where the player is. The cut seeks
 * before reading, so keeping the last minute of an hour does not decode the
 * hour in front of it.
 */
export default function Tool() {
  const [start, setStart] = createSignal('0');
  const [end, setEnd] = createSignal('');

  return (
    <AudioEditTool
      tool="audio-trimmer"
      copy={copy}
      preview={Preview}
      action="Trim"
      controls={(s) => {
        setStart('0');
        setEnd(formatTimecode(s.duration));
        return (
          <div class="space-y-3">
            <div class="grid gap-4 sm:grid-cols-2">
              <TextField id="audio-trimmer-start" label="Start" value={start()} onInput={setStart} placeholder="00:00.0" />
              <TextField id="audio-trimmer-end" label="End" value={end()} onInput={setEnd} placeholder="00:00.0" />
            </div>
            <div class="flex flex-wrap gap-2">
              <GhostButton onClick={() => setStart(formatTimecode(s.time()))}>Start at the playhead</GhostButton>
              <GhostButton onClick={() => setEnd(formatTimecode(s.time()))}>End at the playhead</GhostButton>
            </div>
            <p class="m-0 text-xs text-muted">Type minutes and seconds such as 01:30.5, or plain seconds such as 90.5.</p>
          </div>
        );
      }}
      job={(s) => {
        const a = parseTimecode(start());
        const b = parseTimecode(end());
        if (a === null || b === null) return 'Type the start and the end as 01:30.5 or 90.5.';
        const range = clampTrim(a, b, s.duration);
        if (!range) return 'The end has to come after the start.';
        return {
          suffix: '-trimmed',
          duration: range.end - range.start,
          build: (input, o) => buildAudioArgs({ input: input.name, ...o, range }),
        };
      }}
    />
  );
}
