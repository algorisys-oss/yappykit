import { createMemo, createSignal, Show } from 'solid-js';
import { CalcModes } from './CalcExtras';
import { TextField } from './DesignControls';
import CodeImage from './CodeImage';
import { readRetailCode, RETAIL, type RetailKind } from '@core/barcode/ean';
import { retailSvg } from '@core/barcode/svg';

/**
 * The body of the EAN and UPC pages: a product number in, its check digit
 * added or verified, and the barcode out. The pages differ only in which
 * symbologies they offer.
 *
 * Imports zen, so only tool routes may import it.
 */
export default function RetailBarcodeTool(props: { id: string; kinds: readonly RetailKind[]; placeholder: string }) {
  const [kind, setKind] = createSignal<RetailKind>(props.kinds[0]!);
  const [number, setNumber] = createSignal('');
  const spec = () => RETAIL[kind()];

  const made = createMemo(() => {
    if (number().trim() === '') return { code: null, error: '' };
    try {
      return { code: readRetailCode(number(), kind()), error: '' };
    } catch (err) {
      return { code: null, error: err instanceof Error ? err.message : 'This number could not be read.' };
    }
  });

  return (
    <div class="mt-8 space-y-4">
      <div class="space-y-4 rounded border border-border bg-surface p-4">
        <Show when={props.kinds.length > 1}>
          <CalcModes label="Barcode" value={kind()} onChange={setKind} options={props.kinds.map((k) => ({ value: k, label: RETAIL[k].name }))} />
        </Show>
        <TextField
          id={`${props.id}-number`}
          label={`${spec().name} number`}
          value={number()}
          onInput={setNumber}
          placeholder={props.placeholder}
          mono
        />
        <p class="m-0 text-xs text-muted">
          Type all {spec().length} digits to check the last one, or the first {spec().length - 1} to have it worked out. Spaces and hyphens are ignored.
        </p>
      </div>
      <Show when={made().error}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {made().error}
        </p>
      </Show>
      <Show when={number().trim() === ''}>
        <p class="text-sm text-muted">Type a number above and the barcode appears here.</p>
      </Show>
      <Show when={made().code}>
        {(code) => (
          <div class="space-y-3">
            <p class="m-0 text-sm text-fg" role="status">
              <Show when={code().added} fallback={<>Check digit {code().check} is correct. </>}>
                Check digit {code().check} added.{' '}
              </Show>
              Full number: <strong class="font-mono">{code().digits}</strong>
            </p>
            <CodeImage
              svg={retailSvg(code().digits, kind())}
              alt={`${spec().name} barcode for ${code().digits}`}
              name={`${kind()}-${code().digits}`}
              maxWidth="24rem"
            />
          </div>
        )}
      </Show>
    </div>
  );
}
