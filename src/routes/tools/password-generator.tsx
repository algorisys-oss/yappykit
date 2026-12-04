import { createSignal } from 'solid-js';
import { Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import GenerateTool, { Field, Gate, clampInt, inputClass, type GeneratedOutput } from '../../components/GenerateTool';
import { CalcModes } from '../../components/CalcExtras';
import { Preview } from '../previews/password-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { PASSWORD_GOALS, generatePassword, groupChars, passwordBits, passwordGroups } from '@core/generate/password';
import copy from '../../catalogue/password-generator/copy';

type Goal = keyof typeof PASSWORD_GOALS | 'custom';

const GOALS: ReadonlyArray<{ value: Goal; label: string }> = [
  { value: 'website', label: 'Website or password manager' },
  { value: 'typeable', label: 'Typed by hand' },
  { value: 'custom', label: 'My own rules' },
];

const MIN_LENGTH = 4;
const MAX_LENGTH = 128;

/**
 * What the bits mean, with the same lines as the passphrase goals
 * (core/words/strength): 50 bits outlasts a site that limits attempts, 80
 * outlasts an offline attack at full speed.
 */
function verdict(bits: number): string {
  const whole = Math.floor(bits);
  if (bits >= 80) return `${whole} bits. Strong enough even for a secret that can be attacked offline.`;
  if (bits >= 50) return `${whole} bits. Fine for an account on a site that limits login attempts; too weak for a master password.`;
  return `${whole} bits. Weak: make it longer or add kinds of character.`;
}

/**
 * Password Generator (English only; see src/catalogue). The use is the main
 * control; length and character sets sit below it, and touching either makes
 * the rules your own. The strength shown is that of the generator's settings,
 * never a guess read off the string.
 */
export default function Tool() {
  useSeo('password-generator', copy);
  const [goal, setGoal] = createSignal<Goal>('website');
  const [lower, setLower] = createSignal(true);
  const [upper, setUpper] = createSignal(true);
  const [digits, setDigits] = createSignal(true);
  const [symbols, setSymbols] = createSignal(true);
  const [noLookalikes, setNoLookalikes] = createSignal(false);
  const [requireEach, setRequireEach] = createSignal(true);
  const [length, setLength] = createSignal(String(PASSWORD_GOALS.website.length));
  // Blocks for reading off one screen; kept when the rules become your own.
  const [group, setGroup] = createSignal<number>(PASSWORD_GOALS.website.group);

  let more: HTMLDetailsElement | undefined;

  function chooseGoal(g: Goal) {
    setGoal(g);
    if (g === 'custom') {
      if (more) more.open = true;
      return;
    }
    const p = PASSWORD_GOALS[g];
    setLower(p.sets.lower);
    setUpper(p.sets.upper);
    setDigits(p.sets.digits);
    setSymbols(p.sets.symbols);
    setNoLookalikes('noLookalikes' in p.sets ? p.sets.noLookalikes : false);
    setRequireEach(p.requireEach);
    setLength(String(p.length));
    setGroup(p.group);
  }

  const own = (set: (v: boolean) => void) => (v: boolean) => {
    set(v);
    setGoal('custom');
  };

  function generate(): GeneratedOutput[] {
    // Every option is read here, before anything can throw, so each one is tracked.
    const groups = passwordGroups({ lower: lower(), upper: upper(), digits: digits(), symbols: symbols(), noLookalikes: noLookalikes() });
    const size = clampInt(length(), MIN_LENGTH, MAX_LENGTH, 20);
    const each = requireEach();
    const block = group();
    const pw = generatePassword({ length: size, groups, requireEach: each });
    const bits = passwordBits(groups.map((g) => [...g].length), size, each);
    const chars = groups.reduce((n, g) => n + [...g].length, 0);
    const notes = [
      `${verdict(bits)} Counted from the rules: ${size} characters drawn from ${chars}${each && groups.length > 1 ? ', with every kind present' : ''}.`,
    ];
    if (block > 0 && size > block) notes.push(`To read it off: ${groupChars(pw, block, ' ')}`);
    return [{ label: 'Password', text: pw, rows: size > 64 ? 3 : 1, notes }];
  }

  const toggle = (label: string, get: () => boolean, set: (v: boolean) => void) => (
    <label class="flex items-center gap-3 text-sm text-fg">
      <Switch checked={get()} onChange={own(set)} />
      {label}
    </label>
  );

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="password-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <Gate tool="password-generator">
        <GenerateTool
          id="password"
          generate={generate}
          regenerateLabel="New password"
          footnote="Made on this device with its secure random generator. Nothing is uploaded or kept."
        >
          <CalcModes label="What is it for?" value={goal()} onChange={chooseGoal} options={GOALS} />
          <details ref={more} class="text-sm">
            <summary class="min-h-11 cursor-pointer py-2 font-medium text-fg">Length and characters</summary>
            <div class="mt-3 space-y-4">
              <Field id="password-length" label="Length" hint={`From ${MIN_LENGTH} to ${MAX_LENGTH} characters.`}>
                <input
                  id="password-length"
                  type="number"
                  min={MIN_LENGTH}
                  max={MAX_LENGTH}
                  inputMode="numeric"
                  value={length()}
                  onInput={(e) => {
                    setLength(e.currentTarget.value);
                    setGoal('custom');
                  }}
                  aria-describedby="password-length-hint"
                  class={`${inputClass} sm:max-w-40`}
                />
              </Field>
              <div class="flex flex-wrap gap-x-6 gap-y-3">
                {toggle('Lowercase', lower, setLower)}
                {toggle('Uppercase', upper, setUpper)}
                {toggle('Digits', digits, setDigits)}
                {toggle('Symbols', symbols, setSymbols)}
              </div>
              <div class="flex flex-wrap gap-x-6 gap-y-3">
                {toggle('At least one of each kind', requireEach, setRequireEach)}
                {toggle('Avoid lookalikes (I l 1 O 0 o)', noLookalikes, setNoLookalikes)}
              </div>
            </div>
          </details>
        </GenerateTool>
      </Gate>
      <ToolContent route="password-generator" copy={copy} />
    </main>
  );
}
