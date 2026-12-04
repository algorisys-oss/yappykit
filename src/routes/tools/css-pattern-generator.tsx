import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, GhostButton, RangeField, SelectField } from '../../components/DesignControls';
import { Preview } from '../previews/css-pattern-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { PATTERNS, patternDeclarations, type PatternKind } from '@core/css/pattern';
import { cssRule } from '@core/css/rule';
import { safeCssValue } from '@core/css/escape';
import copy from '../../catalogue/css-pattern-generator/copy';

/** CSS Pattern Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-pattern-generator', copy);
  const [kind, setKind] = createSignal<PatternKind>('stripes');
  const [fg, setFg] = createSignal('#1b1f3b');
  const [bg, setBg] = createSignal('#fff6d6');
  const [size, setSize] = createSignal(24);
  const [weight, setWeight] = createSignal(6);
  const [angle, setAngle] = createSignal(45);

  const weighted = () => PATTERNS.find((p) => p.value === kind())!.weighted;
  const decls = () =>
    patternDeclarations({ kind: kind(), fg: safeCssValue(fg()), bg: safeCssValue(bg()), size: size(), weight: weight(), angle: angle() });

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-pattern-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="pattern"
        backdrops={false}
        code={() => cssRule('.pattern', decls())}
        preview={() => ({
          html: '<div class="p"></div>',
          css: `.p{width:100%;height:100%;border-radius:14px;${decls().replace(/\n/g, '')}}`,
        })}
      >
        <SelectField id="pattern-kind" label="Pattern" value={kind()} options={PATTERNS} onChange={setKind} />
        <ColorField id="pattern-fg" label="Shape colour" value={fg()} onChange={setFg} />
        <ColorField id="pattern-bg" label="Background colour" value={bg()} onChange={setBg} />
        <GhostButton
          onClick={() => {
            const f = fg();
            setFg(bg());
            setBg(f);
          }}
        >
          Swap colours
        </GhostButton>
        <RangeField id="pattern-size" label="Repeats every" value={size()} min={4} max={160} unit="px" onChange={setSize} />
        <Show when={weighted()}>
          <RangeField
            id="pattern-weight"
            label={kind() === 'dots' ? 'Dot width' : 'Line thickness'}
            value={weight()}
            min={1}
            max={Math.max(1, size() - 1)}
            unit="px"
            onChange={setWeight}
          />
        </Show>
        <Show when={kind() === 'stripes'}>
          <RangeField id="pattern-angle" label="Angle" value={angle()} min={0} max={180} unit="deg" onChange={setAngle} />
        </Show>
      </CssGenTool>
      <ToolContent route="css-pattern-generator" copy={copy} />
    </main>
  );
}
