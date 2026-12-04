import { createSignal, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CssGenTool from '../../components/CssGenTool';
import { ColorField, GhostButton, RangeField, TextField, download, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/css-blob-generator';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { blobPath, blobRadius, blobSvg } from '@core/css/blob';
import { cssRule } from '@core/css/rule';
import { safeCssValue } from '@core/css/escape';
import { randomString } from '@core/generate/random';
import copy from '../../catalogue/css-blob-generator/copy';

type Output = 'css' | 'svg';

const SEED_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

/** CSS Blob Generator (English only; see src/catalogue). */
export default function Tool() {
  useSeo('css-blob-generator', copy);
  const [output, setOutput] = createSignal<Output>('css');
  const [seed, setSeed] = createSignal('moss');
  const [wild, setWild] = createSignal(60);
  const [points, setPoints] = createSignal(6);
  const [color, setColor] = createSignal('#ff7a45');
  const { copied, copy: copyText } = useCopy();

  const radius = () => blobRadius(seed(), wild());
  const path = () => blobPath(seed(), points(), wild());
  const svg = () => blobSvg(path(), safeCssValue(color()) || '#000000');
  const cssCode = () =>
    `/* blob seed: ${seed().replace(/\*\//g, '')} */\n` +
    cssRule('.blob', [`width: 240px`, `height: 240px`, `background: ${safeCssValue(color())}`, `border-radius: ${radius()}`]);

  return (
    <main class="mx-auto max-w-5xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="css-blob-generator" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CssGenTool
        id="blob"
        code={() => (output() === 'css' ? cssCode() : svg())}
        codeLabel={output() === 'css' ? 'CSS' : 'SVG'}
        preview={() =>
          output() === 'css'
            ? { html: '<div class="b"></div>', css: `.b{width:240px;height:240px;background:${safeCssValue(color())};border-radius:${radius()};}` }
            : { html: svg().replace('width="200" height="200"', 'width="240" height="240"'), css: 'svg{display:block}' }
        }
        actions={
          <>
            <GhostButton onClick={() => download(svg(), `blob-${seed()}.svg`, 'image/svg+xml')}>Download SVG</GhostButton>
            <GhostButton onClick={() => void copyText('path', path())}>{copied() === 'path' ? 'Copied' : 'Copy path only'}</GhostButton>
          </>
        }
      >
        <fieldset class="m-0 min-w-0 border-0 p-0">
          <legend class="mb-2 p-0 text-sm font-medium">Make it as</legend>
          <div class="flex flex-wrap gap-4 text-sm text-fg">
            <label class="flex min-h-11 items-center gap-2">
              <input type="radio" name="blob-output" checked={output() === 'css'} onChange={() => setOutput('css')} />
              CSS border-radius
            </label>
            <label class="flex min-h-11 items-center gap-2">
              <input type="radio" name="blob-output" checked={output() === 'svg'} onChange={() => setOutput('svg')} />
              SVG path
            </label>
          </div>
        </fieldset>
        <TextField id="blob-seed" label="Seed" value={seed()} onInput={setSeed} mono />
        <GhostButton onClick={() => setSeed(randomString(6, SEED_ALPHABET))}>New blob</GhostButton>
        <RangeField id="blob-wild" label="How irregular" value={wild()} min={0} max={100} unit="%" onChange={setWild} />
        <Show when={output() === 'svg'}>
          <RangeField id="blob-points" label="Bumps" value={points()} min={3} max={12} onChange={setPoints} />
        </Show>
        <ColorField id="blob-color" label="Colour" value={color()} onChange={setColor} />
      </CssGenTool>
      <ToolContent route="css-blob-generator" copy={copy} />
    </main>
  );
}
