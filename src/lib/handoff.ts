/**
 * Carrying a file dropped on the home page's START square into the tool the
 * visitor then opens, so they do not have to pick it a second time.
 *
 * The file stays in memory in this tab: it is held here, then put into the
 * tool's own file input and announced with the same `change` event a real pick
 * fires. No tool has to know about it, and it never touches storage or the
 * network. If the tool has no input that accepts the file, nothing happens and
 * the visitor picks as usual.
 */

let pending: File | null = null;
let forTools: ReadonlySet<string> = new Set();

/**
 * Hold a file for the tools it was dealt to. Opening any other tool does not
 * receive it: a photo dropped a minute ago should not turn up in a tool the
 * visitor reached some other way.
 */
export function holdFile(file: File | null, tools: readonly string[] = []): void {
  pending = file;
  forTools = new Set(tools);
}

export function heldFile(): File | null {
  return pending;
}

/** Does an `accept` attribute (".pdf,image/*") admit this file? Empty admits all. */
export function accepts(accept: string, file: Pick<File, 'name' | 'type'>): boolean {
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((r) =>
    r.startsWith('.') ? name.endsWith(r) : r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r,
  );
}

/**
 * Give the held file to the first file input under `root` that takes it.
 * Waits up to `timeoutMs` for the tool to render one. Resolves true if handed.
 */
export function deliverHeldFile(root: ParentNode, tool: string, timeoutMs = 4000): Promise<boolean> {
  const file = pending;
  if (!file || !forTools.has(tool)) return Promise.resolve(false);
  pending = null;

  const tryNow = (): boolean => {
    const inputs = Array.from(root.querySelectorAll<HTMLInputElement>('input[type="file"]'));
    const input = inputs.find((i) => !i.disabled && accepts(i.accept, file));
    if (!input) return false;
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  };

  if (tryNow()) return Promise.resolve(true);
  return new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      if (tryNow()) finish(true);
    });
    const timer = setTimeout(() => finish(false), timeoutMs);
    function finish(ok: boolean) {
      observer.disconnect();
      clearTimeout(timer);
      resolve(ok);
    }
    observer.observe(root as Node, { childList: true, subtree: true });
  });
}
