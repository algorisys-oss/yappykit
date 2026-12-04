import { createSignal } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { CalcField, type CalcSection } from '../../components/CalcTool';
import { CalcTable } from '../../components/CalcExtras';
import { Preview } from '../previews/px-to-rem';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseNumber, parseOptional } from '@core/calc/number';
import { convertLength, cssNumber, parseLength, remTable } from '@core/css/length';
import copy from '../../catalogue/px-to-rem/copy';

/** px ⇄ rem ⇄ em Converter (English only; see src/catalogue). */
export default function Tool() {
  useSeo('px-to-rem', copy);
  const [size, setSize] = createSignal('18px');
  const [root, setRoot] = createSignal('16');
  const [parent, setParent] = createSignal('');

  const rootPx = () => parseNumber(root(), 'Root font size', { min: 1, max: 1000 });

  /** The table follows the root size, and keeps the default while the box holds something unreadable. */
  const tableRoot = () => {
    try {
      return rootPx();
    } catch {
      return 16;
    }
  };

  function compute(): CalcSection[] | null {
    const length = parseLength(size());
    if (!length) return null;
    const r = rootPx();
    const p = parseOptional(parent(), 'Parent font size', r, { min: 1, max: 1000 });
    const out = convertLength(length, r, p);
    return [
      {
        title: `${cssNumber(length.value)}${length.unit} is`,
        rows: [
          { label: 'Pixels', value: `${cssNumber(out.px)}px` },
          { label: 'rem', value: `${cssNumber(out.rem)}rem`, hint: `Against a root size of ${cssNumber(r)}px.` },
          { label: 'em', value: `${cssNumber(out.em)}em`, hint: `Against a parent size of ${cssNumber(p)}px.` },
        ],
        note: 'rem follows the html font size. em follows the font size of the element it sits in, so it compounds when you nest.',
      },
    ];
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="px-to-rem" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="px-rem" compute={compute} empty="Type a size, such as 18px or 1.5rem.">
        <CalcField
          id="px-rem-size"
          label="Size"
          value={size()}
          onInput={setSize}
          placeholder="18px"
          hint="A number with px, rem or em. A bare number is read as pixels."
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <CalcField
            id="px-rem-root"
            label="Root font size (px)"
            value={root()}
            onInput={setRoot}
            inputMode="decimal"
            hint="16 unless your CSS sets a font size on html."
          />
          <CalcField
            id="px-rem-parent"
            label="Parent font size for em (px)"
            value={parent()}
            onInput={setParent}
            inputMode="decimal"
            placeholder={root()}
            hint="Leave blank when the parent uses the root size."
          />
        </div>
      </CalcTool>
      <CalcTable
        id="px-rem-table"
        caption={`Common sizes at a ${cssNumber(tableRoot())}px root`}
        headers={['Pixels', 'rem']}
        rows={remTable(tableRoot()).map((r) => [`${r.px}px`, `${cssNumber(r.rem)}rem`])}
      />
      <ToolContent route="px-to-rem" copy={copy} />
    </main>
  );
}
