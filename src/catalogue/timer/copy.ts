import type { ToolCopy } from '../types';

/** Timer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Online Timer with Alarm: Kitchen Timer That Rings | YappyKit',
  seoDescription:
    'A simple online timer that rings a bell when time is up. Set minutes and seconds or pick 1, 5 or 10 minutes. It keeps exact time in a background tab.',
  heroTitle: 'Timer',
  heroNote:
    'Set a time, press Start, and a bell rings when it reaches zero. It keeps correct time even when you switch to another tab.',
  content: {
    howItWorks: [
      'When you press Start, the page notes the exact moment the timer will reach zero. The display is that moment minus the current time, worked out afresh several times a second.',
      'Browsers slow down background tabs, sometimes to one update a minute, so a timer that counted down one second per tick would run late. This one never counts ticks, so it is right whenever you look.',
      'The bell is booked ahead on the browser\'s audio clock at the moment you press Start. That clock is not slowed down in background tabs, so the bell rings on time even if the page is hidden. The sound is made in the page; nothing is downloaded or sent.',
    ],
    steps: [
      'Type a time, such as 5 for five minutes or 2:30 for two and a half minutes, or press one of the quick times.',
      'Press Start. Press Test the bell first if you want to check your volume.',
      'Pause and resume as you need, or press +1 minute to add time.',
      'When the bell rings, press Stop the bell, or Start again to run the same time once more.',
    ],
    tips: [
      'Keep the tab open, even in the background. The tab title shows the time left, and changes to "Time is up" at zero.',
      'If your phone or computer goes to sleep, the page sleeps too. For a long timer, keep the screen on or use a device timer as well.',
      'For several rounds of work and rest, the Pomodoro Timer switches between them for you.',
    ],
    faqs: [
      {
        q: 'Will the timer work if I switch tabs?',
        a: 'Yes. The time left is worked out from the clock, not counted, and the bell is booked on the audio clock when you press Start. Both stay correct in a background tab. The tab title shows the time left so you can check from another tab.',
      },
      {
        q: 'Why did I hear no bell?',
        a: 'Check that "Ring a bell at the end" is ticked and that your device is not muted. Browsers only allow sound after a click on the page, so the bell is unlocked by the Start button. If the browser still blocks it, the page says so under the buttons. A computer that went to sleep also pauses sound.',
      },
      {
        q: 'How long can the timer run?',
        a: 'From 1 second up to 24 hours. For something further away, such as a date next month, use the Countdown, which counts down to a date and time.',
      },
      {
        q: 'Is 2:30 two minutes thirty or two hours thirty?',
        a: 'In this timer, 2:30 is two minutes and thirty seconds, like a microwave. Type 2h 30m for two and a half hours, or 2:30:00.',
      },
    ],
  },
  article: {
    heading: 'Why a browser timer can be late, and why this one is not',
    paragraphs: [
      'A timer in a web page has two jobs that are harder than they look: showing the right time, and making a sound at the right moment. Both can go wrong when the tab is in the background, which is exactly where a kitchen timer sits while you read a recipe in another tab.',
      'The first problem is counting. The obvious way to build a timer is to subtract one second every second. But browsers slow down hidden tabs to save battery. Chrome lets a hidden page wake about once a second at first, and after a few minutes only about once a minute. A ten-minute timer counted that way can end minutes late. This page does not count. When you press Start, it notes that zero is at, say, 18:42:30, and every time it wakes it subtracts the current time. It may repaint less often while hidden, but it is never wrong.',
      'The second problem is the sound. A bell triggered by the page\'s own timer would wait for the page to wake up, which in a hidden tab could be a minute after zero. So the bell is booked in advance on the audio clock, which runs separately from the page and is not slowed down. Press Start on a 5 minute timer and the bell is already scheduled for 5 minutes later. Pause or reset, and the booking is cancelled.',
      'One rule comes from the browser, not from this page: a site may not play sound until you have clicked on it. That is why the bell is unlocked by the Start button. If a browser refuses anyway, the page tells you, and the timer still runs and still shows "Time is up" in the page and in the tab title.',
      'The limits are those of the device. If your computer goes to sleep or your phone locks the browser, the page stops running until it wakes, and the bell cannot ring while it sleeps. The timer is not saved, so closing or reloading the tab ends it. And it runs for up to 24 hours; for a date further away, use the Countdown.',
    ],
  },
};

export default copy;
