import { createSignal, onCleanup, onMount, type Accessor } from 'solid-js';

/**
 * The connected game controllers, read once per frame.
 *
 * The Gamepad API has no "button pressed" event: a page polls
 * navigator.getGamepads() and compares. Polling runs on requestAnimationFrame,
 * so it stops in a hidden tab, and only while a page using it is mounted.
 * Browsers also hide controllers until one is touched after the page loads,
 * for privacy, so an empty list is "press a button", not "none connected".
 */

export interface PadButton {
  pressed: boolean;
  value: number;
}

export interface PadSnapshot {
  index: number;
  id: string;
  /** 'standard' when the browser knows the layout, so button 0 is the bottom face button. */
  mapping: string;
  buttons: PadButton[];
  axes: number[];
  canVibrate: boolean;
}

type Actuated = Gamepad & { vibrationActuator?: { playEffect?: (type: string, params: object) => Promise<unknown> } };

/** The standard layout's names, both families, in button order. */
export const STANDARD_BUTTONS = [
  'A / Cross', 'B / Circle', 'X / Square', 'Y / Triangle',
  'LB / L1', 'RB / R1', 'LT / L2', 'RT / R2',
  'Back / Share', 'Start / Options', 'Left stick press', 'Right stick press',
  'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right',
  'Home / PS', 'Touchpad',
] as const;

export function useGamepads(): Accessor<PadSnapshot[]> {
  const [pads, setPads] = createSignal<PadSnapshot[]>([]);
  let frame = 0;

  const read = () => {
    const list = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    const next: PadSnapshot[] = [];
    for (const g of list) {
      if (!g || !g.connected) continue;
      next.push({
        index: g.index,
        id: g.id,
        mapping: g.mapping,
        buttons: g.buttons.map((b) => ({ pressed: b.pressed, value: b.value })),
        axes: [...g.axes],
        canVibrate: typeof (g as Actuated).vibrationActuator?.playEffect === 'function',
      });
    }
    setPads(next);
    frame = requestAnimationFrame(read);
  };

  onMount(() => {
    frame = requestAnimationFrame(read);
  });
  onCleanup(() => cancelAnimationFrame(frame));
  return pads;
}

/** A short rumble on both motors, where the controller and browser support it. */
export async function rumble(index: number): Promise<boolean> {
  const g = navigator.getGamepads()[index] as Actuated | null;
  const play = g?.vibrationActuator?.playEffect;
  if (!g || !play) return false;
  await play.call(g.vibrationActuator, 'dual-rumble', { startDelay: 0, duration: 600, weakMagnitude: 0.8, strongMagnitude: 0.8 });
  return true;
}
