import { createMemo, createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CodeImage from '../../components/CodeImage';
import { CheckField, ColorField, FieldLabel, SelectField, TextField } from '../../components/DesignControls';
import { Pills } from '../../components/ImageGeometryShell';
import { Preview } from '../previews/code-to-image';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { LANGUAGES, type LanguageId } from '@core/code-image/tokenize';
import { CODE_DEFAULTS, PADDINGS, THEMES, checkCode, codeSvg, type CodeFrame, type PaddingId, type ThemeId } from '@core/code-image/svg';
import copy from '../../catalogue/code-to-image/copy';

/**
 * Code to Image (English only; see src/catalogue). The picture is SVG text
 * built from the code, shown and saved through CodeImage, which also
 * rasterises it to PNG at a whole number of pixels per unit. The code is
 * capped (checkCode) so colouring it on this page stays instant.
 */

const SAMPLE = `function greet(name) {
  // Say hello, politely
  const message = \`Hello, \${name}!\`;
  return message.length > 20 ? message.slice(0, 20) : message;
}`;

export default function CodeToImage() {
  useSeo('code-to-image', copy);
  const [code, setCode] = createSignal(SAMPLE);
  const [language, setLanguage] = createSignal<LanguageId>(CODE_DEFAULTS.language);
  const [theme, setTheme] = createSignal<ThemeId>(CODE_DEFAULTS.theme);
  const [frame, setFrame] = createSignal<CodeFrame>(CODE_DEFAULTS.frame);
  const [title, setTitle] = createSignal('');
  const [padding, setPadding] = createSignal<PaddingId>(CODE_DEFAULTS.padding);
  const [numbers, setNumbers] = createSignal(CODE_DEFAULTS.lineNumbers);
  const [shadow, setShadow] = createSignal(CODE_DEFAULTS.shadow);
  const [ground, setGround] = createSignal<'colour' | 'none'>('colour');
  const [colour, setColour] = createSignal(CODE_DEFAULTS.background!);

  const problem = createMemo(() => checkCode(code()));
  const svg = createMemo(() =>
    problem()
      ? ''
      : codeSvg(code(), {
          language: language(),
          theme: theme(),
          frame: frame(),
          title: title(),
          padding: padding(),
          background: ground() === 'colour' ? colour() : null,
          lineNumbers: numbers(),
          shadow: shadow(),
        }),
  );
  /** Named after the title when there is one, so app.ts saves as app-ts.png. */
  const name = () => title().trim().replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'code';

  const area = 'box-border block w-full resize-y rounded border border-border bg-bg p-2 font-mono text-sm text-fg';

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="code-to-image" preview={Preview}>
        {copy.heroNote}
      </ToolHero>

      <div class="mt-8 space-y-6">
        <div>
          <FieldLabel for="code-to-image-code" hint="Up to 300 lines">Code</FieldLabel>
          <textarea id="code-to-image-code" rows={8} spellcheck={false} value={code()} onInput={(e) => setCode(e.currentTarget.value)} class={area} />
        </div>
        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <SelectField<LanguageId> id="code-to-image-language" label="Language" value={language()} options={LANGUAGES.map((l) => ({ value: l.id, label: l.label }))} onChange={setLanguage} />
          <TextField id="code-to-image-title" label="File name in the title bar" value={title()} placeholder="greet.js" onInput={setTitle} />
        </div>
        <Pills<ThemeId> label="Colours" options={THEMES.map((t) => ({ value: t.id, label: t.label }))} value={theme()} onChange={setTheme} />
        <div class="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <Pills<CodeFrame> label="Window" options={[{ value: 'macos', label: 'Three dots' }, { value: 'windows', label: 'Window buttons' }, { value: 'none', label: 'No bar' }]} value={frame()} onChange={setFrame} />
          <Pills<PaddingId> label="Space around it" options={PADDINGS.map((p) => ({ value: p.id, label: p.label }))} value={padding()} onChange={setPadding} />
          <Pills<'colour' | 'none'> label="Background" options={[{ value: 'colour', label: 'A colour' }, { value: 'none', label: 'Transparent' }]} value={ground()} onChange={setGround} />
          <div>
            <CheckField id="code-to-image-numbers" label="Line numbers" checked={numbers()} onChange={setNumbers} />
            <CheckField id="code-to-image-shadow" label="Drop shadow" checked={shadow()} onChange={setShadow} />
          </div>
        </div>
        <Show when={ground() === 'colour'}>
          <ColorField id="code-to-image-colour" label="Background colour" value={colour()} onChange={setColour} />
        </Show>

        <Show
          when={!problem()}
          fallback={
            <p class="rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
              {problem()}
            </p>
          }
        >
          <CodeImage svg={svg()} alt="The code as a picture" name={name()} maxWidth="100%" />
        </Show>
      </div>
      <ToolContent route="code-to-image" copy={copy} />
    </main>
  );
}
