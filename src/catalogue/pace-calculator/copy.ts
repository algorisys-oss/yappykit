import type { ToolCopy } from '../types';

/** Pace Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Pace Calculator: Running Pace, Finish Time, Distance | YappyKit',
  seoDescription:
    'Work out running pace per kilometre and per mile from a distance and a time, or a finish time from a pace, with even-pace times for 5K to marathon.',
  heroTitle: 'Pace Calculator',
  heroNote:
    'Give two of distance, finish time and pace, and see the third, in kilometres and miles, with what that pace means for 5K, 10K, half and full marathons.',
  content: {
    howItWorks: [
      'Pace is time divided by distance. Give any two of distance, finish time and pace, and the page works out the third. A 5K in 25:00 is a pace of 5:00 per kilometre.',
      'Every answer is shown per kilometre and per mile, with the speed in km/h and mph. The mile is the exact international mile, 1.609344 km.',
      'Below the answer, the page lists how long each standard race would take at the same pace. Everything runs on this page.',
    ],
    steps: [
      'Pick what to work out: pace, finish time or distance.',
      'Pick a race distance, or Other distance to type your own in kilometres or miles.',
      'Type the finish time as h:mm:ss or mm:ss, or the pace as m:ss per kilometre or per mile.',
      'Read the pace, time, distance and speed, and the race times at that pace. Press Copy beside any of them.',
    ],
    tips: [
      'A bare number in a time box is minutes, so 45 means 45:00.',
      'To plan a goal race, pick Finish time, choose the race and type the pace you train at.',
      'A pace from a watch is per kilometre or per mile depending on its settings. Pick the matching option, or the answer will be off by 60%.',
    ],
    faqs: [
      {
        q: 'What pace do I need for a sub-2-hour half marathon?',
        a: 'Pick Pace, choose Half marathon and type 2:00:00. The answer is 5:41 per kilometre, or 9:09 per mile. Run a few seconds faster than that to leave room for crowds and turns.',
      },
      {
        q: 'How do I convert a pace per mile to a pace per kilometre?',
        a: 'Divide the seconds by 1.609344. 8:00 per mile is 480 seconds, which gives 298 seconds, or 4:58 per kilometre. Pick Distance or Finish time, set the pace to per mile, and the page shows both.',
      },
      {
        q: 'Are the race times a prediction?',
        a: 'No. They are the times you would run if you held this pace the whole way. Most runners slow down over longer races, so read the longer times as a best case.',
      },
      {
        q: 'How long is a marathon?',
        a: '42.195 km, which is 26.219 miles. A half marathon is half of that, 21.0975 km.',
      },
    ],
  },
  article: {
    heading: 'Pace, time and distance for runners',
    paragraphs: [
      'Runners talk in pace, the time it takes to cover one kilometre or one mile, rather than in speed. Pace is the upside down of speed: time divided by distance instead of distance divided by time. Any two of distance, finish time and pace give the third. Distance times pace is the finish time. Finish time divided by distance is the pace. Finish time divided by pace is the distance.',
      'Here is a worked example. A runner finishes a 5K in 25 minutes. 25 minutes is 1,500 seconds, and 1,500 divided by 5 is 300 seconds, a pace of 5:00 per kilometre. A mile is 1.609344 km, so the pace per mile is 300 times 1.609344, which is 482.8 seconds, or 8:03 per mile. The speed is 5 km in a quarter of an hour, 12 km/h, which is 7.46 mph.',
      'The page also shows what that pace means over other races. At 5:00 per kilometre, held all the way, a 10K takes 50:00, a half marathon 1:45:29 and a marathon 3:30:59. These are plain multiplications. They answer the question of what a pace adds up to, which is useful for setting a goal and checking a plan.',
      'They are not a forecast of what you will run. Most runners slow down as the distance grows. Prediction formulas, such as the one Peter Riegel published in 1977, add a few percent of slowing for each doubling of the distance. A good 5K at 5:00 per kilometre suggests a marathon closer to four hours than to three and a half. Training, weather and hills matter more than any formula.',
      'The tool has limits. It assumes an even pace, with no splits, hills or stops. Times are rounded to the nearest second. Race distances are the official ones, but a GPS watch often measures a course a little long, so your watch pace may differ from the page. It works for running and walking alike, but has no swim or cycling units.',
    ],
  },
};

export default copy;
