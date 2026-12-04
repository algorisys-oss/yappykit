import type { ToolCopy } from '../types';

/** Cron Expression Helper: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Cron Expression Helper: Explain Cron and See Next Runs | YappyKit',
  seoDescription:
    'Paste a crontab schedule and read it in plain English, with the next run times in any time zone, daylight saving included. Runs in your browser.',
  heroTitle: 'Cron Expression Helper',
  heroNote:
    'Type a cron schedule and read it back in plain words, with the next times it will run in the time zone you pick.',
  content: {
    howItWorks: [
      'A cron expression is five fields separated by spaces: minute, hour, day of the month, month and day of the week. Each field is a number, a range (1-5), a list (1,15), a step (*/10) or * for "every". Months and days can also be written as names: JAN, MON. "0 9 * * 1-5" means minute 0 of hour 9, any day of the month, any month, Monday to Friday.',
      'The tool reads the expression the way Vixie cron and cronie read it, which is what most Linux crontabs use. It writes the schedule out in words, then walks forward through the calendar in your chosen time zone and lists the next runs. The zone rules come from your browser’s own database, so daylight saving changes are where they really are.',
      'Nothing is sent anywhere. The expression is parsed and the dates are worked out on this page.',
    ],
    steps: [
      'Type or paste a cron expression, or press one of the examples.',
      'Read the "In words" line to check it says what you meant.',
      'Pick the time zone the server runs in. On most servers that is UTC.',
      'Read the next runs, and copy the expression or any run time.',
    ],
    tips: [
      'Servers usually run cron in UTC. Pick the server’s zone, not your own, or every run time will be off by your offset.',
      'A sixth field usually means seconds, from Quartz, Spring or AWS. Classic cron has no seconds field, and the tool says so.',
      '"5/20" in the minute field means 5, 25 and 45: a start with a step runs to the end of the field.',
      'Both 0 and 7 mean Sunday in the day-of-week field.',
    ],
    faqs: [
      {
        q: 'Why does "0 0 1 * MON" run on Mondays as well as the 1st?',
        a: 'When both the day of month and the day of week are restricted, cron runs on a day that matches EITHER one. It is an old rule that surprises everyone once. If either field starts with *, as in */2, both must match instead.',
      },
      {
        q: 'What happens to a job at 2:30 on the night the clocks go forward?',
        a: 'That night 2:30 does not exist in zones that jump from 2:00 to 3:00. Vixie cron and cronie run the job once, as soon as the clock jumps, so the tool shows it at 03:00 and marks it. Other schedulers differ: systemd timers and Kubernetes CronJobs may skip it.',
      },
      {
        q: 'And on the night the clocks go back?',
        a: 'Then an hour happens twice. A job at a fixed time, such as 1:30, runs once, the first time round. A job with * in its minute or hour field, such as */30, runs through both passes, so it fires twice in that hour. The tool shows both and marks the second.',
      },
      {
        q: 'Why does it say my schedule never runs?',
        a: 'Because the day can never come. "0 0 31 2 *" asks for the 31st of February, and "0 0 31 4 *" for the 31st of April. Cron accepts these without complaint and simply never runs them. The leap day, "0 0 29 2 *", is fine: it runs every four years.',
      },
      {
        q: 'Does it support Quartz or AWS cron syntax?',
        a: 'Not yet. It reads the five-field syntax of Linux crontabs, GitHub Actions and Kubernetes. Quartz and AWS add a seconds or year field and characters like ?, L, W and #, which mean nothing to classic cron.',
      },
    ],
  },
  article: {
    heading: 'Reading "0 0 1 * MON" and "30 2 * * *" the way cron does',
    paragraphs: [
      'Cron looks simple: five fields, and each one either matches the current minute or does not. Every minute, the cron daemon checks the clock against each line of the crontab and runs the lines that match. Take "0 9 * * 1-5". The minute must be 0, the hour must be 9, the day of the month, the month and the day of the week are free except that the weekday must be 1 to 5, Monday to Friday. So at 09:00 on a weekday the line matches and the job runs. Most schedules are no harder than that, and the "In words" line above reads them back so you can catch a slip such as swapping the minute and the hour.',
      'The first trap is the day rule. You might expect "0 0 1 * MON" to mean "midnight on the 1st, if it is a Monday", which would run once or twice a year. It does not. When both day fields are restricted, cron runs if EITHER matches. So this line runs at midnight on the 1st of every month and also every Monday. Starting on Tuesday 30 January 2024, the next runs are Thursday 1 February (the 1st), Monday 5 February and Monday 12 February. The tool lists exactly those. There is a further twist from Vixie cron’s source code: a field only counts as restricted if it does not start with *. So "0 12 */2 * MON" means "every other day of the month, but only if it is also a Monday", because */2 starts with *.',
      'The second trap is daylight saving. Cron works in wall-clock time, and twice a year the wall clock misbehaves. In New York on 10 March 2024 the clocks jumped from 1:59 straight to 3:00, so a job set for "30 2 * * *" had no 2:30 to run at. Vixie cron and cronie handle this by running jobs from the skipped hour as soon as the clock jumps, so the job ran at 03:00 local time, which was 07:00 UTC. The next night it was back at 02:30. On 3 November 2024 the clocks went back from 1:59 to 1:00, so 1:30 happened twice. A job set for "30 1 * * *" ran only the first time, at 05:30 UTC. A job set for "*/30 1 * * *" ran four times that hour: 1:00 and 1:30 before the change, then 1:00 and 1:30 again after it. The tool follows these rules and marks each run they affect.',
      'Those rules are cronie’s and Debian cron’s. Other schedulers chose differently. systemd timers work on real elapsed time and handle the change their own way, Kubernetes CronJobs historically used the controller’s zone, and many cloud schedulers only run in UTC. That is the strongest argument for running servers on UTC, where none of this happens: UTC has no daylight saving, so every day has every minute exactly once.',
      'The third trap is the impossible date. Cron does not check that a date can exist. "0 0 31 2 *" is accepted by every crontab and runs never, because February never has a 31st. The tool spots this and says so, rather than searching the calendar forever. Leap days are fine: "0 0 29 2 *" from March 2024 runs next on 29 February 2028 and then 2032. The search looks up to nine years ahead, which is enough for a leap day even across 2100, a year that skips its leap day.',
      'The tool reads the five-field syntax used by Linux crontabs, GitHub Actions and Kubernetes, plus the @daily style shortcuts. It does not read Quartz or AWS syntax with seconds, years, ? or L. Run times are counted from the moment you typed, and the list is a preview, not a promise: a server that is down, busy or set to another zone will not run on this schedule.',
    ],
  },
};

export default copy;
