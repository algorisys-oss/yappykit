import { createSignal, For } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { ChmodCalculatorPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import {
  BITS,
  chmodArgs,
  describeMode,
  fromUmask,
  hasBit,
  parseOctal,
  parseSymbolic,
  shellQuote,
  toOctal,
  toSymbolic,
  withBit,
} from '@core/chmod/chmod';
import copy from '../../catalogue/chmod-calculator/copy';

const CLASSES = [
  { name: 'Owner', bits: [BITS.ownerRead, BITS.ownerWrite, BITS.ownerExec] },
  { name: 'Group', bits: [BITS.groupRead, BITS.groupWrite, BITS.groupExec] },
  { name: 'Others', bits: [BITS.othersRead, BITS.othersWrite, BITS.othersExec] },
] as const;
const ACTIONS = ['Read', 'Write', 'Run'] as const;

const SPECIAL = [
  { bit: BITS.setuid, label: 'Run as the owner (setuid)' },
  { bit: BITS.setgid, label: 'Run as the group (setgid)' },
  { bit: BITS.sticky, label: 'Only owners can delete (sticky)' },
];

/** chmod Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('chmod-calculator', copy);
  const [mode, setMode] = createSignal(0o755);
  const [octalText, setOctalText] = createSignal('755');
  const [symText, setSymText] = createSignal('rwxr-xr-x');
  const [editError, setEditError] = createSignal('');
  const [file, setFile] = createSignal('deploy.sh');
  const [umask, setUmask] = createSignal('022');

  /** Every view follows the mode, except the one being typed in. */
  function show(m: number, except?: 'octal' | 'symbolic') {
    setMode(m);
    setEditError('');
    if (except !== 'octal') setOctalText(toOctal(m));
    if (except !== 'symbolic') setSymText(toSymbolic(m));
  }

  function typed(text: string, which: 'octal' | 'symbolic') {
    (which === 'octal' ? setOctalText : setSymText)(text);
    try {
      show(which === 'octal' ? parseOctal(text) : parseSymbolic(text), which);
    } catch (err) {
      setEditError(`${which === 'octal' ? 'Octal' : 'Symbolic'}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function compute(): CalcSection[] | null {
    if (editError()) throw new Error(editError());
    const m = mode();
    const target = shellQuote(file().trim() || 'file');
    const sections: CalcSection[] = [
      {
        rows: [
          { label: 'Octal', value: toOctal(m) },
          { label: 'Symbolic', value: toSymbolic(m) },
          { label: 'As ls -l shows a file', value: `-${toSymbolic(m)}` },
          { label: 'Command', value: `chmod ${toOctal(m)} ${target}` },
          { label: 'Command, symbolic', value: `chmod ${chmodArgs(m)} ${target}` },
          { label: 'In words', value: describeMode(m) },
        ],
      },
    ];
    if (umask().trim() !== '') {
      let u;
      try {
        u = fromUmask(umask());
      } catch (err) {
        throw new Error(`umask: ${err instanceof Error ? err.message : String(err)}`);
      }
      sections.push({
        title: `With umask ${toOctal(u.umask)}`,
        rows: [
          { label: 'New files', value: `${toOctal(u.file)} (${toSymbolic(u.file)})` },
          { label: 'New folders', value: `${toOctal(u.dir)} (${toSymbolic(u.dir)})` },
        ],
        note: 'Files start from 666 and folders from 777; the umask takes bits away. A program can ask for less, never for more.',
      });
    }
    return sections;
  }

  const box = 'h-5 w-5 accent-[var(--zen-color-primary)]';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="chmod-calculator" preview={ChmodCalculatorPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="chmod" compute={compute}>
        <table class="w-full text-sm">
          <caption class="mb-2 text-start text-sm font-medium">Permissions</caption>
          <thead>
            <tr>
              <th scope="col" class="text-start font-medium text-muted">Who</th>
              <For each={ACTIONS}>{(a) => <th scope="col" class="font-medium text-muted">{a}</th>}</For>
            </tr>
          </thead>
          <tbody>
            <For each={CLASSES}>
              {(c) => (
                <tr>
                  <th scope="row" class="py-2 text-start font-medium">{c.name}</th>
                  <For each={c.bits}>
                    {(bit, i) => (
                      <td class="text-center">
                        <input
                          type="checkbox"
                          class={box}
                          aria-label={`${c.name} ${ACTIONS[i()]!.toLowerCase()}`}
                          checked={hasBit(mode(), bit)}
                          onChange={(e) => show(withBit(mode(), bit, e.currentTarget.checked))}
                        />
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <fieldset class="m-0 flex flex-wrap gap-x-5 gap-y-2 border-0 p-0">
          <legend class="mb-2 text-sm font-medium">Special bits</legend>
          <For each={SPECIAL}>
            {(s) => (
              <label class="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  class={box}
                  checked={hasBit(mode(), s.bit)}
                  onChange={(e) => show(withBit(mode(), s.bit, e.currentTarget.checked))}
                />
                {s.label}
              </label>
            )}
          </For>
        </fieldset>
        <div class="grid gap-3 sm:grid-cols-2">
          <CalcField id="chmod-octal" label="Octal" value={octalText()} onInput={(v) => typed(v, 'octal')} placeholder="755" inputMode="numeric" />
          <CalcField
            id="chmod-symbolic"
            label="Symbolic"
            value={symText()}
            onInput={(v) => typed(v, 'symbolic')}
            placeholder="rwxr-xr-x"
            hint="Paste from ls -l too: -rwxr-xr-x"
          />
          <CalcField id="chmod-file" label="File or folder name" value={file()} onInput={setFile} placeholder="deploy.sh" />
          <CalcField id="chmod-umask" label="umask" value={umask()} onInput={setUmask} placeholder="022" inputMode="numeric" />
        </div>
      </CalcTool>
      <ToolContent route="chmod-calculator" copy={copy} />
    </main>
  );
}
