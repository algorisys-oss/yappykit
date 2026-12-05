/**
 * Slide control for the presentation mode: which key or click does what, and
 * the timer's text. Pure, so the mapping is tested rather than clicked through.
 *
 * The keys are the ones a presentation clicker sends (most send PageUp and
 * PageDown) plus the ones people reach for on a keyboard. A click goes back
 * only from the left quarter of the screen: forward is what a click almost
 * always means, and a small target for it would be a trap.
 */

export type DeckAction = 'next' | 'prev' | 'first' | 'last';

const KEYS: Record<string, DeckAction> = {
  ArrowRight: 'next',
  ArrowDown: 'next',
  ' ': 'next',
  PageDown: 'next',
  Enter: 'next',
  ArrowLeft: 'prev',
  ArrowUp: 'prev',
  PageUp: 'prev',
  Backspace: 'prev',
  Home: 'first',
  End: 'last',
};

export function keyAction(key: string): DeckAction | null {
  return KEYS[key] ?? null;
}

export function clickAction(x: number, width: number): DeckAction {
  return x < width / 4 ? 'prev' : 'next';
}

export function applyAction(page: number, action: DeckAction, count: number): number {
  switch (action) {
    case 'next':
      return Math.min(count, page + 1);
    case 'prev':
      return Math.max(1, page - 1);
    case 'first':
      return 1;
    case 'last':
      return count;
  }
}

const two = (n: number) => String(n).padStart(2, '0');

/** "0:05", "12:03", "1:02:03". */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}
