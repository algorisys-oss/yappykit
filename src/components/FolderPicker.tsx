import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { canDropFolder, canPickFolder, MAX_FILES, pickedFromDrop, pickedFromFiles, type Walked } from '../lib/folder-drop';

/**
 * Intake for the tools that look at many files at once: a Files picker, a
 * Folder picker where the browser has one, and a drop anywhere on the page.
 * Each pick ADDS to what the tool holds, so two folders can be looked at
 * together; the tool offers its own Clear.
 *
 * Only names and sizes are taken here. Where the browser cannot pick or walk
 * a folder, the page says so in place of a button that would do nothing.
 */
export default function FolderPicker(props: {
  /** Prefix for element ids. */
  id: string;
  onPicked: (walked: Walked) => void;
}) {
  const [dragging, setDragging] = createSignal(false);
  const [reading, setReading] = createSignal(false);
  const folderPicker = canPickFolder();
  const folderDrop = canDropFolder();

  async function take(walk: Promise<Walked>) {
    setReading(true);
    try {
      props.onPicked(await walk);
    } finally {
      setReading(false);
    }
  }

  const fromInput = (input: HTMLInputElement) => {
    const files = input.files;
    if (!files?.length) return;
    const picked = pickedFromFiles(files);
    void take(Promise.resolve({ picked: picked.slice(0, MAX_FILES), truncated: picked.length > MAX_FILES, unreadable: 0 }));
    // Picking the same folder again should still fire a change.
    input.value = '';
  };

  // The drop target is the whole page, as on the other file tools.
  onMount(() => {
    const over = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      setDragging(true);
    };
    const leave = (e: DragEvent) => {
      if (e.relatedTarget === null) setDragging(false);
    };
    const drop = (e: DragEvent) => {
      setDragging(false);
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      void take(pickedFromDrop(e.dataTransfer));
    };
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    onCleanup(() => {
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
    });
  });

  const input =
    'box-border block w-full cursor-pointer rounded border border-border bg-bg p-2 text-sm text-fg file:me-3 file:cursor-pointer file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-accent-fg';

  return (
    <div class={`rounded border border-dashed p-4 ${dragging() ? 'border-accent bg-accent-soft' : 'border-border bg-surface'}`}>
      <div class={`grid gap-4 ${folderPicker ? 'sm:grid-cols-2' : ''}`}>
        <div>
          <label class="mb-2 block text-sm font-medium" for={`${props.id}-files`}>
            Files
          </label>
          <input id={`${props.id}-files`} type="file" multiple onChange={(e) => fromInput(e.currentTarget)} class={input} />
        </div>
        <Show when={folderPicker}>
          <div>
            <label class="mb-2 block text-sm font-medium" for={`${props.id}-folder`}>
              Folder
            </label>
            <input
              id={`${props.id}-folder`}
              type="file"
              ref={(el) => (el.webkitdirectory = true)}
              onChange={(e) => fromInput(e.currentTarget)}
              class={input}
            />
          </div>
        </Show>
      </div>
      <p class="mt-2 text-xs text-muted">
        {folderDrop
          ? 'Or drop files or folders anywhere on this page. Only names and sizes are read to list them, and nothing is uploaded.'
          : 'Or drop files anywhere on this page. This browser cannot open a dropped folder, so pick files instead. Nothing is uploaded.'}
      </p>
      <Show when={!folderPicker}>
        <p class="mt-1 text-xs text-muted">This browser has no folder picker. Choose the files themselves; several at once is fine.</p>
      </Show>
      <Show when={reading()}>
        <p class="mt-2 text-sm text-muted" role="status">
          Listing files…
        </p>
      </Show>
    </div>
  );
}
