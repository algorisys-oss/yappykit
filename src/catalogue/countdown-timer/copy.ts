import type { ToolCopy } from '../types';

/** Countdown: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Countdown to a Date: Live Days, Hours, Minutes, Seconds | YappyKit',
  seoDescription:
    'Count down to any date and time with a live display of days, hours, minutes and seconds. After the moment passes, it counts the time since instead.',
  heroTitle: 'Countdown',
  heroNote:
    'Pick a date and a time. The page counts down to it in days, hours, minutes and seconds, live, and keeps counting after it has passed.',
  content: {
    howItWorks: [
      'The date and time you pick are read in your device\'s time zone and turned into one exact moment. Each time the display updates, it subtracts the current time from that moment.',
      'Nothing is counted down step by step. Browsers slow down timers in background tabs, sometimes to once a minute, and a countdown that subtracted one second per tick would fall behind. This one reads the clock, so it is right the moment you look.',
      'The seconds round up while counting down, so the display reaches 00 at the moment itself and not half a second early. Once the moment has passed, the page counts the time since. Nothing is sent anywhere.',
    ],
    steps: [
      'Pick the date.',
      'Pick the time. It starts at midnight, the start of that day.',
      'Give the countdown a name if you like, such as "Holiday" or "Launch".',
      'Watch the days, hours, minutes and seconds count down. The browser tab\'s title shows the time left too.',
    ],
    tips: [
      'Keep the tab open in the background: the tab title shows the time left, so you can glance at it from another tab.',
      'For a short timer that rings when it ends, such as 10 minutes for tea, use the Timer instead.',
      'For a countdown shown on a live stream, with a separate window to capture, use the stream countdown timer.',
    ],
    faqs: [
      {
        q: 'Which time zone is the countdown in?',
        a: 'Your device\'s time zone, named under the Time field. A countdown to 18:00 counts to 18:00 where you are. To count down to a moment in another zone, convert the time first with the World Clock.',
      },
      {
        q: 'Will the countdown stay right in a background tab?',
        a: 'Yes. It is worked out from the clock each time it updates, not by counting ticks. Browsers slow background tabs down, so the display may update less often while hidden, but it is correct each time it does.',
      },
      {
        q: 'Does it ring or alert when it reaches zero?',
        a: 'No. It is a display, and the heading changes to "Time since" when the moment passes. For a sound at the end, use the Timer, which rings a bell.',
      },
      {
        q: 'Is my countdown saved?',
        a: 'No. The date, time and name stay on this page only and are gone when you close it. Nothing is stored or sent.',
      },
    ],
  },
  article: {
    heading: 'Counting down to New Year, and past it',
    paragraphs: [
      'The page opens on a countdown to midnight on 1 January next year, because that is the countdown most people want at some point. Change the date and time to anything else: a flight, an exam, a product launch, the end of a sale. Type a name such as "Launch" and the heading uses it, with the full date shown underneath.',
      'Say it is 4 December 2026 at 12:00 and you count down to 00:00 on Friday, 1 January 2027. The display shows 27 days, 12 hours, 00 minutes and 00 seconds. Each second it moves on by one. If you switch to another tab and come back an hour later, it shows 27 days, 11 hours, without catching up step by step, because it was never counting steps.',
      'The seconds round up on the way down. With 1.4 seconds left, the display reads 00:00:02, not 00:00:01, and it reads 00 for the first time at the exact moment. This is the same rule a kitchen timer or a launch clock follows. After the moment, the heading changes to "Time since" and the count goes up, rounded down, like an ordinary clock.',
      'The time zone matters more than people expect. The countdown uses the zone your device is set to, and says which one under the Time field. If you are in London and the launch is at 09:00 in New York, a countdown to 09:00 would end five hours early. Convert the time with the World Clock first, then count down to the converted time.',
      'There are limits. The countdown is only as right as your device\'s clock, so a computer whose clock is wrong will count to the wrong moment. It makes no sound at zero; the Timer does that. It is not saved, so reloading the page starts again from the default. And a device asleep shows nothing until it wakes, though the time is right when it does.',
    ],
  },
};

export default copy;
