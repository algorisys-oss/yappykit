import type { ToolCopy } from '../types';

/** Pomodoro Timer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Pomodoro Timer: 25 Minute Focus Rounds with Breaks | YappyKit',
  seoDescription:
    'A Pomodoro timer that runs 25 minute focus rounds with 5 minute breaks and a 15 minute long break, rings a bell at each change, and keeps time in a background tab.',
  heroTitle: 'Pomodoro Timer',
  heroNote:
    'Work in focus rounds with short breaks between them, and a longer break after every fourth round. A bell rings at each change, even with the tab in the background.',
  content: {
    howItWorks: [
      'The timer runs a focus round, then a short break, then another focus round, and so on. After every fourth focus round, the break is a long one. You can change all four numbers.',
      'Each round ends at an exact moment on the clock, and the next round starts at that moment, not when the page next wakes up. A hidden tab may only wake once a minute, but the rounds never slide.',
      'Bells for the coming round ends are booked ahead on the browser\'s audio clock, which keeps running at full speed in a background tab. So each bell rings on time while you work in another window. Nothing is sent anywhere.',
    ],
    steps: [
      'Check the lengths: 25 minutes of focus, 5 minute short breaks, a 15 minute long break after 4 rounds. Change them if you like.',
      'Press Start and work on one task until the bell rings.',
      'Take the break. The next round starts by itself unless you untick "Start the next round by itself".',
      'Use Skip to end a round early, Pause to stop the clock, and Reset to start the count again.',
    ],
    tips: [
      'Keep a scrap of paper by you during a focus round. Write down distractions instead of acting on them, and deal with them in the break.',
      'If 25 minutes feels too short for deep work, try 50 and 10. The method is the rhythm, not the exact numbers.',
      'For a single timer with no rounds, use the Timer. For counting up, use the Stopwatch.',
    ],
    faqs: [
      {
        q: 'What is the Pomodoro Technique?',
        a: 'A way of working in timed rounds, created by Francesco Cirillo in the late 1980s and named after his tomato-shaped kitchen timer. The usual pattern is 25 minutes of focus, a 5 minute break, and a longer break of 15 to 30 minutes after four rounds.',
      },
      {
        q: 'Will it keep time if I switch to another window?',
        a: 'Yes. Each round ends at a fixed moment, and the page works out the time left from the clock, so a background tab loses nothing. The bells are booked on the audio clock in advance, so they ring on time too. The tab title shows the time left and the round.',
      },
      {
        q: 'What does Skip do?',
        a: 'It ends the current round now and moves to the next one. A skipped focus round counts as finished, so the long break still comes after the right number of rounds.',
      },
      {
        q: 'Why did the bell not ring?',
        a: 'Browsers only allow sound after you click on the page, so the bell is unlocked by Start. Check that "Ring a bell when a round ends" is ticked and that your device is not muted. If the browser blocks sound, the page says so. A computer that goes to sleep also stops the bell.',
      },
    ],
  },
  article: {
    heading: 'A morning in four rounds',
    paragraphs: [
      'Press Start at 9:00 with the standard settings. The first focus round ends at 9:25, and a bell rings. The short break runs until 9:30, when the bell rings again and the second focus round starts by itself. Rounds two and three follow the same pattern, ending at 9:55 and 10:25 with breaks to 10:00 and 10:30. The fourth focus round ends at 10:55, and since it is the fourth, the break is the long one: 15 minutes, to 11:10. Then the cycle starts again.',
      'That schedule holds even if you never look at the page. The usual way to build a timer in a browser is to count down one second per tick, but browsers slow down hidden tabs, sometimes to one tick a minute. A counted timer would drift later with every round. Here each round ends at a fixed moment, and the next one starts at that same moment, so after four rounds the long break still begins at 10:55 exactly.',
      'Sound is the other half. The page books the bell for each coming round end on the audio clock when you press Start, so the 9:25 bell, the 9:30 bell and the ones after them are already scheduled. They ring on time while you work in another window, without waiting for the page to wake up. Pause, Skip or Reset cancels the bookings and makes new ones.',
      'The numbers are yours to change. Many people find 25 minutes too short for writing or coding and use 50 minute rounds with 10 minute breaks. Changes apply from the next round, so the round you are in keeps the length it started with. If you prefer to start each round yourself, untick "Start the next round by itself" and the timer waits at the start of each round.',
      'There are limits. The page has to stay open; closing or reloading it ends the session, and nothing is saved. A computer that goes to sleep stops the bells, though the time is right again when it wakes. And the timer does not track tasks or keep a history: it counts the focus rounds finished, and that is all.',
    ],
  },
};

export default copy;
