import AudioEditTool from '../../components/AudioEditTool';
import { Preview } from '../previews/audio-converter';
import copy from '../../catalogue/audio-converter/copy';
import { buildAudioArgs, formatFromName } from '@core/audio/format';

/**
 * Audio Converter (English only; see src/catalogue).
 *
 * The edit is no edit at all: the shell's format and quality choice is the
 * whole tool. A WAV is offered as MP3 and anything else as WAV, since a
 * converter that starts on the file's own format would convert to itself.
 */
export default function Tool() {
  return (
    <AudioEditTool
      tool="audio-converter"
      copy={copy}
      preview={Preview}
      action="Convert"
      defaultFormat={(name) => (formatFromName(name) === 'wav' ? 'mp3' : 'wav')}
      job={(s) => ({
        suffix: '',
        duration: s.duration,
        build: (input, o) => buildAudioArgs({ input: input.name, ...o }),
      })}
    />
  );
}
