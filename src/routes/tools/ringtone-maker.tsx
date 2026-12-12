import { createSignal } from 'solid-js';
import AudioEditTool from '../../components/AudioEditTool';
import { CheckField, GhostButton, RangeField, TextField } from '../../components/DesignControls';
import { Preview } from '../previews/ringtone-maker';
import copy from '../../catalogue/ringtone-maker/copy';
import { DEFAULT_RINGTONE_SEC, IPHONE_MAX_SEC, ringtoneArgs, ringtoneRange } from '@core/audio/ringtone';
import { formatTimecode, parseTimecode } from '@core/video/trim';

/**
 * Ringtone Maker (English only; see src/catalogue).
 *
 * Where the ringtone starts and how long it lasts, capped at the 40 seconds
 * iOS accepts, with a short fade so it does not start or stop mid-note.
 * Saves as M4R for an iPhone or MP3 for Android.
 */
export default function Tool() {
  const [start, setStart] = createSignal('0');
  const [length, setLength] = createSignal(DEFAULT_RINGTONE_SEC);
  const [fade, setFade] = createSignal(true);

  return (
    <AudioEditTool
      tool="ringtone-maker"
      copy={copy}
      preview={Preview}
      action="Make ringtone"
      formats={['m4r', 'mp3']}
      controls={(s) => {
        setStart('0');
        return (
          <div class="space-y-4">
            <div class="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
              <TextField id="ringtone-start" label="Start" value={start()} onInput={setStart} placeholder="00:00.0" />
              <GhostButton onClick={() => setStart(formatTimecode(s.time()))}>Start at the playhead</GhostButton>
            </div>
            <p class="m-0 text-xs text-muted">Play the song, pause where the ringtone should begin, and press the button. Or type minutes and seconds, such as 01:05.</p>
            <RangeField id="ringtone-length" label="Length" value={length()} min={5} max={IPHONE_MAX_SEC} step={1} unit="s" onChange={setLength} />
            <CheckField id="ringtone-fade" label="Fade in and out" checked={fade()} onChange={setFade} />
            <p class="m-0 text-xs text-muted">An iPhone accepts ringtones up to 40 seconds long. M4R is the iPhone ringtone format; choose MP3 for Android.</p>
          </div>
        );
      }}
      job={(s) => {
        const a = parseTimecode(start());
        if (a === null) return 'Type the start as 01:05 or 65.';
        const range = ringtoneRange(a, length(), s.duration, 'iphone');
        if (!range) return 'The start is after the end of the song.';
        return {
          suffix: '-ringtone',
          duration: range.end - range.start,
          build: (input, o) => ringtoneArgs({ input: input.name, output: o.output, range, fadeIn: fade() ? 0.5 : 0, fadeOut: fade() ? 2 : 0, format: o.format }),
        };
      }}
    />
  );
}
