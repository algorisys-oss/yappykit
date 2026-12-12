import { createSignal, For, Show } from 'solid-js';
import { Button, SegmentedControl } from '../../lib/zen';
import ToolHero from '../../components/ToolHero';
import ToolContent from '../tool-content';
import { ExportPicker, ExportStatus, Tiles, useExport } from '../../components/ExportViewer';
import { download, useCopy } from '../../components/DesignControls';
import { Preview } from '../previews/instagram-unfollowers';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/instagram-unfollowers/copy';

/**
 * Instagram Unfollowers Checker (English only; see src/catalogue).
 *
 * From the data export only: no login, no password, nothing sent to
 * Instagram or anyone else. The list is as old as the export.
 */
type Which = 'notBack' | 'fans';

export default function Tool() {
  useSeo('instagram-unfollowers', copy);
  const x = useExport('instagram');
  const [which, setWhich] = createSignal<Which>('notBack');
  const [filter, setFilter] = createSignal('');
  const { copied, copy: copyText } = useCopy();
  const list = () => {
    const r = x.report();
    if (!r) return [];
    const all = which() === 'notBack' ? r.notFollowingBack : r.fans;
    const q = filter().trim().toLowerCase();
    return q ? all.filter((a) => a.username.toLowerCase().includes(q)) : all;
  };
  const csv = () => 'username,profile\n' + list().map((a) => `${a.username},${a.href}`).join('\n');

  return (
    <main class="mx-auto max-w-3xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="instagram-unfollowers" preview={Preview}>{copy.heroNote}</ToolHero>
      <div class="mt-8 space-y-6">
        <ExportPicker id="instagram-files" label="Your Instagram data" accept=".zip,.json,.html" busy={x.busy()} onFiles={(f) => void x.open(f)}
          hint="The ZIP from Download your information, or followers_1 and following from it (JSON or HTML). Read on this device; no login, nothing uploaded." />
        <ExportStatus busy={x.busy()} error={x.error()} />
        <Show when={x.report()}>
          {(r) => (
            <>
              <Tiles items={[
                { label: 'Followers', value: r().followers.toLocaleString() },
                { label: 'Following', value: r().following.toLocaleString() },
                { label: "Don't follow you back", value: r().notFollowingBack.length.toLocaleString() },
                { label: 'Mutual', value: r().mutual.toLocaleString() },
              ]} />
              <div class="flex flex-wrap items-end gap-4">
                <SegmentedControl aria-label="Which list" value={which()} onChange={(v: string) => setWhich(v as Which)} options={[
                  { value: 'notBack', label: `Don't follow you back (${r().notFollowingBack.length})` },
                  { value: 'fans', label: `You don't follow back (${r().fans.length})` },
                ]} />
                <div>
                  <label class="mb-1 block text-sm" for="ig-filter">Find a name</label>
                  <input id="ig-filter" type="search" value={filter()} onInput={(e) => setFilter(e.currentTarget.value)} class="box-border min-h-11 rounded border border-border bg-bg px-3 text-sm text-fg" />
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => void copyText('list', list().map((a) => a.username).join('\n'))}>{copied() === 'list' ? 'Copied' : 'Copy names'}</Button>
                <Button variant="outline" size="sm" onClick={() => download(csv(), which() === 'notBack' ? 'not-following-back.csv' : 'fans.csv', 'text/csv;charset=utf-8')}>Download CSV</Button>
              </div>
              <ul class="m-0 list-none divide-y divide-border rounded border border-border p-0" data-testid="ig-list">
                <For each={list()} fallback={<li class="p-3 text-sm text-muted">Nobody in this list.</li>}>
                  {(a) => (
                    <li class="flex items-center justify-between gap-3 p-3 text-sm">
                      <a href={a.href} target="_blank" rel="noopener noreferrer" class="font-medium text-fg">@{a.username}</a>
                      <Show when={a.since}><span class="text-xs text-muted">followed {new Date(a.since! * 1000).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}</span></Show>
                    </li>
                  )}
                </For>
              </ul>
              <p class="m-0 text-xs text-muted">The lists are as of the day you requested the export. Someone who unfollowed you since will not show until you download a new one.</p>
            </>
          )}
        </Show>
      </div>
      <ToolContent route="instagram-unfollowers" copy={copy} />
    </main>
  );
}
