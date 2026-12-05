import type { ToolCopy } from '../types';

/** Metronome: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Online Metronome: Accurate Clicks from 30 to 260 BPM | YappyKit',
  seoDescription:
    'A free online metronome from 30 to 260 BPM with accented first beats and 1 to 7 beats per bar. Clicks are timed on the audio clock. Save a click track as WAV.',
  heroTitle: 'Metronome',
  heroNote:
    'Set the tempo and the beats per bar, then press Play. Clicks are timed by the audio clock, not by a page timer, so they stay steady. A click track can be saved as WAV.',
  content: {
    howItWorks: [
      'Web pages usually time things with a timer that fires whenever the browser gets round to it, which can be tens of milliseconds late. A metronome built that way wobbles. This one uses the timer only to book clicks shortly before they are due, each at an exact time on the AudioContext clock, which runs on the audio thread.',
      'The timer wakes every 25 ms and books every click due in the next 100 ms. In a background tab, where browsers slow timers down, it books further ahead, so no beat is missed. The timer may be late; the clicks are not.',
      'The first beat of each bar is a higher, louder click. Download WAV books every click of the file at once on an offline audio context, so the click track is exact to the sample.',
    ],
    steps: [
      'Type a tempo in BPM, or use the minus and plus buttons.',
      'Choose how many beats are in a bar, or No accent for plain clicks.',
      'Set the volume and press Play. The lights follow the beat.',
      'Press Stop or Escape to stop, or choose a length and press Download WAV for a click track.',
    ],
    tips: [
      'Change the tempo while it plays; the next click uses the new tempo, with no restart.',
      'Practise a hard passage at 60% of the target tempo, then add 4 or 5 BPM each time you play it cleanly.',
      'Choose 3 beats per bar for a waltz, 4 for most pop and rock, and 6 for many jigs and slow ballads counted in two groups of three.',
      'Load the WAV into a recording app as a click track to keep a band in time.',
    ],
    faqs: [
      {
        q: 'How accurate is it?',
        a: 'Each click is scheduled on the audio hardware clock, so the timing between clicks is as exact as your sound card. What can vary is the delay between the sound leaving the browser and reaching your ears, which is the same for every click and does not affect the tempo.',
      },
      {
        q: 'Does it keep time in a background tab?',
        a: 'Yes. Browsers slow timers in hidden tabs, so the page books clicks 1.5 seconds ahead while hidden. A tempo change made in that state takes up to 1.5 seconds to be heard.',
      },
      {
        q: 'What do Andante and Allegro mean?',
        a: 'They are traditional Italian tempo names. Andante (a walking pace) is roughly 76 to 108 BPM and Allegro (fast and lively) roughly 120 to 168 BPM. Books disagree at the edges by a few BPM, so treat the name as a guide.',
      },
      {
        q: 'Why is there a range of 30 to 260 BPM?',
        a: 'That covers practically all music. Below 30 BPM the gap between clicks is two seconds, which is hard to feel as a pulse; most people would count subdivisions instead.',
      },
    ],
  },
  article: {
    heading: 'Why a web metronome drifts, and how this one does not',
    paragraphs: [
      'The simplest way to build a metronome on a web page is to set a timer that plays a click every half second for 120 BPM. It sounds fine for a few beats. Then the page does something else, such as redrawing or garbage collection, and a click arrives 20 ms late. Switch to another tab and the browser may slow the timer to once a second, and the metronome falls apart. Musicians notice a 20 ms wobble, and they certainly notice a missing beat.',
      'This metronome uses a different design, known as a lookahead scheduler. The page still has a timer, but it does not play anything. Every 25 ms it asks the audio system what time it is and books any click that falls due in the next 100 ms, at its exact time. The audio system plays booked sounds on its own clock, sample by sample, so a click booked for 12.5 seconds plays at 12.5 seconds however busy the page is. If the timer wakes late, it simply books from where it left off.',
      'Here is what that means in practice. Set 90 BPM and the status line reads 667 ms between beats, Andante. Choose 4 beats per bar and every fourth click is higher and louder, so you always know where the bar starts. Change the tempo to 100 while it plays and, within a beat, the clicks arrive 600 ms apart. Nothing restarts and the bar count carries on.',
      'The WAV download is a click track: the same clicks, rendered offline with every beat booked at once. A 60 second file at 120 BPM has exactly 120 clicks, each starting on the exact sample, which makes it useful as a guide track in a recording app or for checking that another device keeps time.',
      'There are limits. Bluetooth headphones add a delay of 100 to 300 ms between the browser and your ears. The tempo stays exact, but the clicks reach you late, so playing along with a band in the room through Bluetooth will feel off; use wired headphones or a speaker. While the tab is hidden, a tempo change takes up to 1.5 seconds to be heard. And the lights are drawn by the page, so on a busy computer they can lag slightly behind the sound, which stays on time.',
    ],
  },
};

export default copy;
