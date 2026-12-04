import type { ToolCopy } from '../types';

/** Stopwatch: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Online Stopwatch with Lap Times | YappyKit',
  seoDescription:
    'A precise online stopwatch with lap times to the hundredth of a second. Marks the fastest and slowest lap, copies all laps as a table, and keeps time in a background tab.',
  heroTitle: 'Stopwatch',
  heroNote:
    'Press Start, press Lap to record a split, and press Stop when you are done. Each lap shows its own time and the running total.',
  content: {
    howItWorks: [
      'When you press Start, the page notes the exact moment. The time shown is the current time minus that moment, plus any time from before a stop, worked out on every screen refresh.',
      'Nothing is counted tick by tick. So the stopwatch keeps exact time while the tab is in the background, when browsers slow pages down, and shows the right time the moment you come back.',
      'A lap records the total at the moment you press it. The lap time is the difference from the lap before, so laps add up exactly to the total. Nothing is saved or sent anywhere.',
    ],
    steps: [
      'Press Start.',
      'Press Lap each time you want to record a split, such as at the end of each lap of a track.',
      'Press Stop to pause, and Resume to carry on from the same time.',
      'Press Copy laps to copy the table, then Reset to clear it.',
    ],
    tips: [
      'The fastest and slowest laps are marked once you have two or more.',
      'Copied laps are separated by tabs, so they paste into a spreadsheet as three columns.',
      'To count down instead of up, use the Timer. To add up times you already have, use the Duration Calculator.',
    ],
    faqs: [
      {
        q: 'How precise is it?',
        a: 'The display shows hundredths of a second, and the time comes from the browser\'s clock, which counts whole milliseconds. The limit is your finger: human reaction time is around 0.2 seconds, so hand timing is only as good as the press.',
      },
      {
        q: 'Does it keep running if I switch tabs?',
        a: 'Yes. The time is worked out from the moment you pressed Start, not counted, so a background tab loses nothing. The display catches up as soon as you look at it again.',
      },
      {
        q: 'Why is the last digit cut, not rounded?',
        a: 'A stopwatch should never show time that has not passed yet. 1.209 seconds shows as 0:01.20, not 0:01.21. Physical stopwatches work the same way.',
      },
      {
        q: 'Are my laps saved?',
        a: 'No. They stay on this page until you reset or close it. Press Copy laps to keep them.',
      },
    ],
  },
  article: {
    heading: 'Timing laps on a track, and reading the splits',
    paragraphs: [
      'Say you run four laps of a 400 metre track. Press Start as you set off, and press Lap as you pass the line each time. After four laps the table might read: lap 1 in 1:38.42, lap 2 in 1:41.07, lap 3 in 1:44.90 and lap 4 in 1:36.15, with a total of 6:40.54. The page marks lap 4 as the fastest and lap 3 as the slowest, which is the pattern of a runner who slowed in the middle and sprinted the end.',
      'Each lap stores the total time at the moment you pressed it, and the lap time is the difference from the previous lap. That means the lap times always add up exactly to the total, with no rounding gap. It also means a late press on one lap makes that lap long and the next one short by the same amount, which is easy to spot in the table.',
      'The stopwatch keeps time by the clock, not by counting. Many browser stopwatches add a hundredth of a second on each tick, and run slow when the browser is busy or the tab is hidden. This one notes the moment you pressed Start and subtracts. You can switch to a music app or another tab during a run, and the time is exact when you come back.',
      'Press Copy laps to take the table with you. The copy has a header row and one row per lap, separated by tabs, so it pastes into Excel, Google Sheets or Numbers as three columns. From there you can chart your splits or compare runs over several weeks.',
      'There are limits. A press on a screen is only as quick as your reaction, around a fifth of a second, so this is no substitute for electronic timing at a race. The laps are not saved, so copy them before closing the tab. And if your device goes to sleep, the page stops refreshing; the time is still right when it wakes, because it is read from the clock.',
    ],
  },
};

export default copy;
