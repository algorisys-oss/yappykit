import { createSignal, Show } from 'solid-js';
import AudioEditTool from '../../components/AudioEditTool';
import { CheckField } from '../../components/DesignControls';
import { Preview } from '../previews/mp3-to-m4r';
import copy from '../../catalogue/mp3-to-m4r/copy';
import { IPHONE_MAX_SEC, ringtoneArgs } from '@core/audio/ringtone';

/**
 * MP3 to M4R (English only; see src/catalogue).
 *
 * The whole file as an iPhone ringtone. iOS refuses ringtones over 40
 * seconds, so a longer file is cut to its first 40 by default, with a short
 * fade-out, and the page says why.
 */
export default function Tool() {
  const [cut, setCut] = createSignal(true);

  return (
    <AudioEditTool
      tool="mp3-to-m4r"
      copy={copy}
      preview={Preview}
      action="Convert to M4R"
      formats={['m4r']}
      controls={(s) => (
        <Show when={s.duration > IPHONE_MAX_SEC} fallback={<p class="m-0 text-sm text-muted">Under 40 seconds, so the whole file fits as an iPhone ringtone.</p>}>
          <div class="space-y-2">
            <CheckField id="m4r-cut" label="Keep the first 40 seconds" checked={cut()} onChange={setCut} />
            <p class="m-0 text-xs text-muted">This file is longer than 40 seconds, the most an iPhone accepts as a ringtone. To choose which 40 seconds, use the Ringtone Maker.</p>
          </div>
        </Show>
      )}
      job={(s) => {
        const range = cut() && s.duration > IPHONE_MAX_SEC ? { start: 0, end: IPHONE_MAX_SEC } : { start: 0, end: s.duration };
        return {
          suffix: '',
          duration: range.end - range.start,
          build: (input, o) => ringtoneArgs({ input: input.name, output: o.output, range, fadeIn: 0, fadeOut: range.end < s.duration ? 1.5 : 0, format: o.format }),
        };
      }}
    />
  );
}
