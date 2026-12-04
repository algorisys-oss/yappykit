import { createMemo, createSignal, Show } from 'solid-js';
import { CalcModes } from './CalcExtras';
import CodeImage from './CodeImage';
import { makeQr, qrSvg, PURPOSES, QUIET_ZONE, RECOVERY, type QrPurpose } from '@core/qr/encode';

/**
 * The QR half of the QR tools: "where will it be used?", the code, its
 * downloads and what it was made as. Each page builds the text (a link, a
 * WIFI: string, a vCard) and hands it over; this decides the rest.
 *
 * Imports zen, so only tool routes may import it.
 */
export default function QrResult(props: {
  /** The text the code holds. Empty shows `empty` instead of a code. */
  payload: string;
  /** Set when the page could not build a payload from what was typed. */
  error?: string;
  /** Shown before anything has been typed. */
  empty: string;
  /** Says what the code holds, for screen readers. */
  alt: string;
  /** Download name without extension. */
  name: string;
  /** Where most codes of this kind end up, so the first choice fits. */
  purpose?: QrPurpose;
}) {
  const [purpose, setPurpose] = createSignal<QrPurpose>(props.purpose ?? 'everyday');
  const made = createMemo(() => {
    if (props.error || !props.payload) return { qr: null, error: '' };
    try {
      return { qr: makeQr(props.payload, purpose()), error: '' };
    } catch (err) {
      return { qr: null, error: err instanceof Error ? err.message : 'This text could not be made into a QR code.' };
    }
  });
  const problem = () => props.error || made().error;

  return (
    <section class="mt-8 space-y-4" aria-label="QR code">
      <CalcModes label="Where will it be used?" value={purpose()} onChange={setPurpose} options={PURPOSES} />
      <Show when={problem()}>
        <p class="rounded border border-danger bg-danger-soft p-3 text-sm text-fg" role="alert">
          {problem()}
        </p>
      </Show>
      <Show when={!props.error && !props.payload}>
        <p class="text-sm text-muted">{props.empty}</p>
      </Show>
      <Show when={made().qr}>
        {(qr) => {
          const inner = () => qr().size - QUIET_ZONE * 2;
          return (
            <div class="space-y-3">
              <CodeImage svg={qrSvg(qr().modules)} alt={props.alt} name={props.name} maxWidth="18rem" />
              <p class="text-sm text-fg" role="status">
                Version {qr().version}, {inner()} x {inner()} modules, error correction level {qr().level}: a scanner can rebuild up to{' '}
                {RECOVERY[qr().level]} of the code if part of it is damaged.
                <Show when={qr().level !== qr().requested}>
                  {' '}
                  Raised from {qr().requested} because this size had room for it at no cost.
                </Show>
              </p>
              <p class="text-xs text-muted">
                {qr().bytes} bytes inside, with a {QUIET_ZONE}-module white border kept around the code. Scan a test print with your phone before you print
                hundreds.
              </p>
            </div>
          );
        }}
      </Show>
    </section>
  );
}
