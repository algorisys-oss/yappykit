import { createSignal } from 'solid-js';
import { SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import TransformTool from '../../components/TransformTool';
import { Preview } from '../previews/json-sort-keys';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { parseJson } from '@core/json/parse';
import { printJson } from '@core/json/print';
import { sortKeys, type SortOptions } from '@core/json/sort';
import copy from '../../catalogue/json-sort-keys/copy';

type Order = NonNullable<SortOptions['order']>;
type Compare = NonNullable<SortOptions['compare']>;

/** JSON Sort Keys (English only; see src/catalogue). */
export default function Tool() {
  useSeo('json-sort-keys', copy);
  const [order, setOrder] = createSignal<Order>('asc');
  const [compare, setCompare] = createSignal<Compare>('code');
  const [layout, setLayout] = createSignal<'indented' | 'line'>('indented');

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="json-sort-keys" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <TransformTool
        id="json-sort-keys"
        inputLabel="Your JSON"
        outputLabel="JSON with sorted keys"
        placeholder={'{"name":"Ada","id":7,"address":{"zip":"N1","city":"London"}}'}
        transform={(text) =>
          printJson(sortKeys(parseJson(text), { order: order(), compare: compare() }), layout() === 'line' ? '' : '  ')
        }
        note={() => 'Every object is sorted, at every level. Arrays keep their order, because in JSON that order is data.'}
        extension="json"
        options={
          <>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Order</span>
              <SegmentedControl
                aria-label="Order"
                options={[
                  { value: 'asc', label: 'A to Z' },
                  { value: 'desc', label: 'Z to A' },
                ]}
                value={order()}
                onChange={setOrder}
              />
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Compare</span>
              <SegmentedControl
                aria-label="Compare"
                options={[
                  { value: 'code', label: 'Like jq -S' },
                  { value: 'natural', label: 'Natural (a2 before a10)' },
                ]}
                value={compare()}
                onChange={setCompare}
              />
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <span class="text-sm font-medium">Layout</span>
              <SegmentedControl
                aria-label="Layout"
                options={[
                  { value: 'indented', label: 'Indented' },
                  { value: 'line', label: 'One line' },
                ]}
                value={layout()}
                onChange={setLayout}
              />
            </div>
          </>
        }
      />
      <ToolContent route="json-sort-keys" copy={copy} />
    </main>
  );
}
