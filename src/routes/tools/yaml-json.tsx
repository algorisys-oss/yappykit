import { createSignal, Show } from 'solid-js';
import { SegmentedControl, Switch } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/yaml-json';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { jsonToYaml, yamlToJson } from '@core/json/yaml-convert';
import copy from '../../catalogue/yaml-json/copy';

type Direction = 'to-json' | 'to-yaml';

/** YAML to JSON and Back (English only; see src/catalogue). */
export default function Tool() {
  useSeo('yaml-json', copy);
  const [direction, setDirection] = createSignal<Direction>('to-json');
  const [indent, setIndent] = createSignal<'0' | '2' | '4'>('2');
  const [yaml11, setYaml11] = createSignal(false);
  // The warnings of the last good conversion, for the note under the output.
  let warnings: string[] = [];

  function transform(text: string): string {
    if (direction() === 'to-json') {
      const r = yamlToJson(text, { indent: Number(indent()) as 0 | 2 | 4, yaml11: yaml11() });
      warnings = r.warnings;
      return r.json;
    }
    const r = jsonToYaml(text, { indent: indent() === '4' ? 4 : 2 });
    warnings = r.warnings;
    return r.yaml;
  }

  const toJson = () => direction() === 'to-json';

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="yaml-json" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="yaml-json"
        inputLabel={toJson() ? 'Your YAML' : 'Your JSON'}
        outputLabel={toJson() ? 'JSON' : 'YAML'}
        placeholder={toJson() ? 'name: web\nports:\n  - 80\n  - 443' : '{"name": "web", "ports": [80, 443]}'}
        transform={transform}
        note={() => (warnings.length ? warnings.join(' ') : toJson() ? 'Valid YAML, converted to JSON.' : 'Valid JSON, converted to YAML.')}
        extension={toJson() ? 'json' : 'yaml'}
        options={
          <>
            <SegmentedControl
              aria-label="Direction"
              options={[
                { value: 'to-json', label: 'YAML to JSON' },
                { value: 'to-yaml', label: 'JSON to YAML' },
              ]}
              value={direction()}
              onChange={(d) => {
                setDirection(d);
                if (d === 'to-yaml' && indent() === '0') setIndent('2');
              }}
            />
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Indent</span>
              <SegmentedControl
                aria-label="Indent"
                options={
                  toJson()
                    ? [
                        { value: '2', label: '2 spaces' },
                        { value: '4', label: '4 spaces' },
                        { value: '0', label: 'One line' },
                      ]
                    : [
                        { value: '2', label: '2 spaces' },
                        { value: '4', label: '4 spaces' },
                      ]
                }
                value={indent()}
                onChange={setIndent}
              />
            </div>
            <Show when={toJson()}>
              <label class="flex items-center gap-3 text-sm text-fg">
                <Switch checked={yaml11()} onChange={setYaml11} />
                Read yes, no, on and off as true and false (YAML 1.1)
              </label>
            </Show>
          </>
        }
      />
      <ToolContent route="yaml-json" copy={copy} />
    </main>
  );
}
