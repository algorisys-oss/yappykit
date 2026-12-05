import type { ToolCopy } from '../types';

/** Audio Inspector: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Audio File Inspector: Peak, RMS, Clipping and Silence | YappyKit',
  seoDescription:
    'See what is in an audio file: duration, sample rate, channels, peak and RMS level in dBFS, clipped samples, DC offset and silence. The file is not uploaded.',
  heroTitle: 'Audio Inspector',
  heroNote:
    'Open a WAV, MP3, M4A, FLAC or Ogg file and see its length, sample rate, levels, clipping and silent stretches. Everything is measured in this tab.',
  content: {
    howItWorks: [
      'Your browser decodes the file with its own audio decoder, the same one that plays audio on web pages. The sample rate is read from the file header first, so the samples are decoded at the rate they were recorded at and not resampled.',
      'A background worker then reads every sample once. It finds the highest peak, the RMS average, any samples at full scale, the average offset from zero, and where the sound starts and stops.',
      'The container and codec line is optional. It needs ffmpeg, which is a 30 MB download the first time, so it only loads when you press Show codec details.',
    ],
    steps: [
      'Choose an audio file.',
      'Wait a moment while it is decoded and measured.',
      'Read the table: duration, sample rate, channels, levels, clipping, DC offset and silence.',
      'Press Show codec details if you also need the codec and bitrate.',
    ],
    tips: [
      'A peak of 0.0 dBFS with many clipped samples usually means the recording was too loud. Turning it down afterwards does not repair the flattened tops.',
      'Silence at the start and end is worth trimming before you upload a podcast episode or a voice note.',
      'For stereo files, a big level difference between left and right often means one microphone was unplugged or turned down.',
      'DC offset above about 1% can cause a click when you cut the audio. Most editors have a filter that removes it.',
    ],
    faqs: [
      {
        q: 'Is this the same as loudness in LUFS?',
        a: 'No. RMS is a plain average of the sample levels. LUFS, which streaming services use, also weights frequencies the way the ear hears them and ignores quiet parts. RMS is a good rough guide, but two files with the same RMS can differ by a few LUFS.',
      },
      {
        q: 'What counts as clipping?',
        a: 'A sample at full scale: the highest or lowest value the format can hold. One or two such samples are harmless. Hundreds in a row usually mean the waveform tops were cut flat when it was recorded or exported.',
      },
      {
        q: 'What counts as silence?',
        a: 'Anything quieter than -60 dBFS, which is below the background noise of most rooms. Silent stretches inside the file are listed when they last 0.2 seconds or longer.',
      },
      {
        q: 'Why does the sample rate say unknown?',
        a: 'The rate is read from the file header. If the header is in a form this page does not recognise, the browser decodes the file at 48 kHz instead, and the page says so rather than showing 48 kHz as if it were the original.',
      },
      {
        q: 'Is my file uploaded?',
        a: 'No. The file is read and measured inside this browser tab. The optional codec step downloads the ffmpeg engine to your browser, but your file still stays on your device.',
      },
    ],
  },
  article: {
    heading: 'Checking a podcast recording before you edit it',
    paragraphs: [
      'Say you recorded a 40 minute interview on a laptop and you want to know if it is usable before you spend an evening editing it. Open the WAV here. The first lines confirm the basics: 40 minutes, 48,000 Hz, 2 (stereo). If the recorder was set to 44,100 Hz by mistake, this is where you find out, before you mix it with music at another rate.',
      'Next, look at the levels. A peak around -6 dBFS and an RMS around -20 dBFS is a healthy speech recording with room to spare. A peak of 0.0 dBFS with 3,000 clipped samples is a warning: somewhere the guest laughed into the microphone and the tops of the waveform were cut off. The Waveform tool will show you where. If the peak is around -30 dBFS, the recording is very quiet, and raising it will raise the hiss as well.',
      'For a stereo file, compare the two channels. If the left peak is -8 dBFS and the right is silent, only one microphone was recorded, and you can safely convert the file to mono. If both channels have the same numbers, the file is probably mono saved as stereo, which doubles its size for nothing.',
      'The silence lines help with trimming. Twelve seconds of silence at the start is the time between pressing record and saying hello. A silent stretch from 18:02 to 18:41 in the middle is probably a pause you meant to cut. The DC offset line catches a rarer fault: a cheap audio interface that adds a constant voltage, which shows up as a value like 2.50% and can make clicks at every edit.',
      'There are limits. Peaks are sample peaks, not true peaks, so a file can read -0.3 dBFS here and still go slightly over 0 dB after it is converted to MP3. RMS is not LUFS, so do not use it to meet a streaming service\'s loudness target exactly. Clipping is only counted at full scale, so a file that clipped and was then turned down shows no clipped samples. And very long files need a lot of memory, because the whole file is decoded at once: one hour of stereo audio at 48 kHz becomes about 1.4 GB of samples.',
    ],
  },
};

export default copy;
