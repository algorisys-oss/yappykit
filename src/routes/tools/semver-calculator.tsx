import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { SemverCalculatorPreview } from '../tool-previews';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { bump, compareVersions, desugarRange, formatVersion, parseVersion, satisfies, type BumpKind } from '@core/semver/semver';
import copy from '../../catalogue/semver-calculator/copy';

/** Puts the field's name in front of its error, since one error box serves four fields. */
function about<T>(field: string, fn: () => T): T {
  try {
    return fn();
  } catch (err) {
    throw new Error(`${field}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

const BUMPS: { kind: BumpKind; label: string }[] = [
  { kind: 'major', label: 'Next major' },
  { kind: 'minor', label: 'Next minor' },
  { kind: 'patch', label: 'Next patch' },
  { kind: 'premajor', label: 'Next pre-major' },
  { kind: 'preminor', label: 'Next pre-minor' },
  { kind: 'prepatch', label: 'Next pre-patch' },
  { kind: 'prerelease', label: 'Next pre-release' },
];

/** SemVer Calculator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('semver-calculator', copy);
  const [version, setVersion] = createSignal('1.4.2-beta.3+build.7');
  const [preid, setPreid] = createSignal('beta');
  const [other, setOther] = createSignal('1.10.0');
  const [range, setRange] = createSignal('^1.4.0');

  function compute(): CalcSection[] | null {
    if (version().trim() === '') return null;
    const v = about('Version', () => parseVersion(version()));
    const shown = formatVersion(v);
    const sections: CalcSection[] = [
      {
        title: 'Parts',
        rows: [
          { label: 'Major', value: String(v.major) },
          { label: 'Minor', value: String(v.minor) },
          { label: 'Patch', value: String(v.patch) },
          { label: 'Pre-release', value: v.prerelease.length ? v.prerelease.join('.') : 'None' },
          { label: 'Build', value: v.build.length ? v.build.join('.') : 'None', hint: 'Build metadata is ignored when versions are compared.' },
        ],
      },
      {
        title: 'Bumped',
        rows: BUMPS.map((b) => ({ label: b.label, value: about('Pre-release name', () => bump(version(), b.kind, preid())) })),
        note: 'The same answers as npm version major, minor, patch and so on, with --preid for the pre-release name.',
      },
    ];

    if (other().trim() !== '') {
      const o = about('Compare with', () => parseVersion(other()));
      const c = compareVersions(v, o);
      const word = c < 0 ? 'lower than' : c > 0 ? 'higher than' : 'equal to';
      sections.push({ title: 'Compared', rows: [{ label: 'Result', value: `${shown} is ${word} ${formatVersion(o)}` }] });
    }

    if (range().trim() !== '') {
      const plain = about('Range', () => desugarRange(range()));
      const yes = satisfies(version(), range());
      const blockedByPre = !yes && v.prerelease.length > 0 && satisfies(version(), range(), { includePrerelease: true });
      sections.push({
        title: 'Range',
        rows: [
          { label: 'Range means', value: plain },
          {
            label: 'Matches',
            value: yes ? `Yes, ${shown} is in ${range().trim()}` : `No, ${shown} is not in ${range().trim()}`,
            hint: blockedByPre
              ? 'It is inside the bounds, but npm only lets a pre-release match a range that names a pre-release of the same major.minor.patch.'
              : undefined,
          },
        ],
      });
    }
    return sections;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="semver-calculator" preview={SemverCalculatorPreview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="semver" compute={compute} empty="Type a version, like 1.4.2.">
        <CalcField id="semver-version" label="Version" value={version()} onInput={setVersion} placeholder="1.4.2" />
        <CalcField
          id="semver-preid"
          label="Pre-release name"
          value={preid()}
          onInput={setPreid}
          placeholder="beta"
          hint="Used by the pre- bumps, e.g. alpha, beta or rc. Leave it empty for plain numbers (2.0.0-0)."
        />
        <CalcField id="semver-other" label="Compare with" value={other()} onInput={setOther} placeholder="1.10.0" />
        <CalcField
          id="semver-range"
          label="npm range"
          value={range()}
          onInput={setRange}
          placeholder="^1.4.0"
          hint="Anything package.json accepts: ^1.2.3, ~1.2, 1.x, >=1.2.7 <1.3.0, 1.2.3 - 2.3.4, joined with ||."
        />
      </CalcTool>
      <ToolContent route="semver-calculator" copy={copy} />
    </main>
  );
}
