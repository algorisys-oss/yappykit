/**
 * Days, hours, minutes and seconds to (or since) a moment, for a live display.
 *
 * The caller passes the clock in and the result is derived from the target
 * instant, never counted down, so a background tab that wakes once a minute
 * still shows the right time the moment it is looked at.
 *
 * Before the moment the seconds round UP, as countdown.ts's clock does: a
 * display that reads 0:00:00 while half a second remains has hit zero early.
 * After it they round down, like any clock counting up.
 */

export interface CountdownParts {
  /** The moment has arrived or gone. */
  past: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function countdownTo(target: number, now: number): CountdownParts {
  const past = target <= now;
  const total = past ? Math.floor((now - target) / 1000) : Math.ceil((target - now) / 1000);
  return {
    past,
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
