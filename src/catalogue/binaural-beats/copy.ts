import type { ToolCopy } from '../types';

/** Binaural Beats: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Binaural Beats Generator: Alpha, Theta, Delta and More | YappyKit',
  seoDescription:
    'Play binaural beats: a slightly different tone in each ear. Pick the beat you want, such as 10 Hz alpha, set the carrier tone, and save it as a stereo WAV.',
  heroTitle: 'Binaural Beats',
  heroNote:
    'Pick the beat you want, for example 10 Hz alpha, and the page plays a tone in each ear a few hertz apart. Use headphones and start quiet.',
  content: {
    howItWorks: [
      'Each ear gets its own steady tone. With a 200 Hz carrier and a 10 Hz beat, the left ear hears 195 Hz and the right ear hears 205 Hz. Neither tone pulses, but the brain combines them and hears a slow beat at the difference, 10 times a second.',
      'This only happens when each ear hears only its own tone, which is why headphones are needed. Through speakers the two tones mix in the air and you hear an ordinary acoustic beat instead.',
      'The band names (delta, theta, alpha, beta, gamma) are the names of brainwave frequency ranges measured with EEG. Download WAV saves the two tones as a stereo file: left channel and right channel.',
    ],
    steps: [
      'Put on headphones.',
      'Choose the beat you want, or type a beat frequency and a carrier tone.',
      'Set the volume low and press Play. Press Stop or Escape at any time.',
      'Choose a length and press Download WAV to keep a stereo file.',
    ],
    tips: [
      'The beat is easiest to hear with a carrier between about 200 and 500 Hz. Above about 1,000 Hz it fades away.',
      'Change the beat while it plays to hear the pulse speed up or slow down.',
      'If you hear no beat at all, check that the headphones are on the right way round and in stereo, not mono.',
      'Use the WAV under music in an editor if you want a background track; keep it quiet.',
    ],
    faqs: [
      {
        q: 'Do binaural beats work?',
        a: 'The beat is a real perception: almost everyone with normal hearing can hear it through headphones. Claims about focus, sleep or anxiety are another matter. Studies are small and the results are mixed, so treat it as something to try, not a treatment.',
      },
      {
        q: 'Why do I need headphones?',
        a: 'The effect depends on each ear hearing a different tone. Speakers send both tones to both ears, where they mix into a normal beat that you hear with one ear just as well.',
      },
      {
        q: 'What is the difference between alpha, theta and the others?',
        a: 'They are frequency ranges: delta below 4 Hz, theta 4 to 8 Hz, alpha 8 to 13 Hz, beta 13 to 30 Hz and gamma above 30 Hz. The names come from EEG recordings of brain activity. The page names whichever range your beat falls in.',
      },
      {
        q: 'Is it safe?',
        a: 'At a low volume it is just two quiet tones. Keep the level low, especially for long sessions, and do not listen while driving. People with epilepsy should ask a doctor first, as a precaution.',
      },
    ],
  },
  article: {
    heading: 'Hearing a beat that is not in the sound',
    paragraphs: [
      'Binaural beats are a trick of hearing that anyone with headphones can try. The physicist Heinrich Wilhelm Dove described them in 1839. Play 195 Hz into your left ear and 205 Hz into your right, and you will hear a soft wobble about 10 times a second, even though neither ear receives anything that wobbles. The beat is made inside your head, where the signals from both ears meet.',
      'This page asks for the beat, because that is the part you choose; the two ear tones follow from it. Pick 10 Hz, alpha, and with the default 200 Hz carrier the status line reads Left ear 195 Hz, right ear 205 Hz. Choose 6 Hz, theta, and the tones move to 197 Hz and 203 Hz. The carrier sets the pitch you hear, and the beat sets how fast it pulses.',
      'The carrier matters more than people expect. The brain can only compare the two ears for lower tones, so the beat is clearest with a carrier between about 200 and 500 Hz and fades away above about 1,000 Hz. Very fast beats stop sounding like a pulse too: above about 30 Hz the wobble turns into a rough, buzzing quality instead. That is why gamma beats sound so different from the slow ones.',
      'You may have read that alpha beats help focus or delta beats help sleep. Those claims come from the idea that the brain falls in step with the beat. Some studies report small effects on mood or attention and others find none, and most are small. The honest position is that the beat is real and the benefits are unproven. If you find a 10 minute session relaxing, that is a fine reason to use it.',
      'There are limits. The effect needs headphones in stereo; a phone set to mono audio, or a single earbud, removes it entirely. The volume slider sets the level in the browser, not the loudness in your ears, which also depends on your system volume, so start low. And the WAV is a plain stereo file: if a later program converts it to mono, the beat disappears and you are left with an ordinary tone.',
    ],
  },
};

export default copy;
