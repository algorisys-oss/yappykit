import type { ToolCopy } from '../types';

/** Time Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Time Calculator: Add or Subtract Hours and Minutes | YappyKit',
  seoDescription:
    'Add hours and minutes to a time of day, subtract them, or find the time between two clock times. Handles am and pm and shifts that cross midnight.',
  heroTitle: 'Time Calculator',
  heroNote:
    'What time is it 8 hours 45 minutes after 9:30? How long is a shift from 22:00 to 06:30? Type the times and read the answer on both clocks.',
  content: {
    howItWorks: [
      'Times are read as a 24-hour clock (14:30) or a 12-hour clock with am or pm (2:30 pm). Seconds are optional. The amount to add or subtract can be written as 1h 30m, 2:15 or 90 min.',
      'The result wraps around midnight like a real clock, and the page says when it lands on the next day or the day before.',
      'For the time between two clock times, an end time earlier than the start time is read as the next day, which is what a night shift means. Everything is worked out in your browser.',
    ],
    steps: [
      'Choose Add time, Subtract time or Time between.',
      'Type the start time, such as 9:30 or 9:30 pm.',
      'Type the time to add or subtract, or the end time.',
      'Read the result on the 24-hour and 12-hour clocks, and copy it.',
    ],
    tips: [
      'To find when to start a task so it ends on time, use Subtract time: the finish time minus how long it takes.',
      'For a timesheet, "Time between" gives decimal hours too. A shift of 8 hours 15 minutes is 8.25 hours.',
      'To add up many lengths of time rather than clock times, use the Duration Calculator.',
    ],
    faqs: [
      {
        q: 'How do I type a time in the afternoon?',
        a: 'Either as a 24-hour time, such as 15:45, or with pm, such as 3:45 pm or 3:45pm. Midnight is 00:00 or 12:00 am, and noon is 12:00 or 12:00 pm.',
      },
      {
        q: 'What happens when the result goes past midnight?',
        a: 'The clock wraps around, and the page says the result is on the next day. 21:30 plus 3 hours 45 minutes is 01:15 the next day. Large amounts can cross several days, and the page counts them.',
      },
      {
        q: 'Does it handle daylight saving changes?',
        a: 'No. The tool works with clock times only, with no date or time zone. On the night clocks change, a real shift lasts an hour more or less than the clock difference suggests. The page cannot know about that, because it has no date.',
      },
      {
        q: 'Is 2:15 two hours fifteen or two minutes fifteen?',
        a: 'In the time to add or subtract, a two-part value such as 2:15 is hours and minutes. Write 2m 15s for two minutes fifteen seconds.',
      },
    ],
  },
  article: {
    heading: 'A roast, a flight and a night shift',
    paragraphs: [
      'Clock arithmetic is easy to get wrong in your head because a clock wraps at 12 or 24 instead of 100. An hour has 60 minutes, so 9:50 plus 20 minutes is 10:10 and not 9:70, and a day has 24 hours, so 23:00 plus 2 hours is 01:00 on the next day. Three everyday questions show how the page handles both.',
      'First, a roast that needs 2 hours 15 minutes and must be ready at 19:00. Choose Subtract time, type 19:00 as the start time and 2h 15m as the time to subtract. The answer is 16:45, or 4:45 PM. If you add 20 minutes of resting time, subtract 2h 35m instead, and the oven goes on at 16:25.',
      'Second, a flight that leaves at 21:30 and takes 3 hours 45 minutes. Choose Add time. The answer is 01:15, or 1:15 AM, and the page says it is on the next day. Note that this is the time on the clock you started from. If the flight crosses a time zone, the local arrival time is different. For that, use the World Clock to convert the result.',
      'Third, a night shift from 22:00 to 06:30. Choose Time between and type both times. Because the end time is earlier than the start time, the page reads it as the next morning, and the answer is 8:30:00, or 8.5 hours. A timesheet that wants decimal hours gets 8.5, not 8.30. The difference is 12 minutes of pay a shift.',
      'There are limits. The page has no dates and no time zones, so it cannot know about daylight saving changes or a different local time at the far end of a journey. A difference between two times is always less than 24 hours; for longer spans, use Date Difference with dates. And a time to add that is a bare number is read as minutes, so type 3h for three hours.',
    ],
  },
};

export default copy;
