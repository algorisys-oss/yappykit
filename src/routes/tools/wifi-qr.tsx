import { createMemo, createSignal, For, Show } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import { CalcModes } from '../../components/CalcExtras';
import { CheckField, TextField } from '../../components/DesignControls';
import QrResult from '../../components/QrResult';
import { Preview } from '../previews/wifi-qr';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { wifiPayload, wifiWarnings, type WifiSecurity } from '@core/qr/wifi';
import copy from '../../catalogue/wifi-qr/copy';

const JOIN: ReadonlyArray<{ value: WifiSecurity; label: string }> = [
  { value: 'WPA', label: 'With a password' },
  { value: 'nopass', label: 'No password' },
  { value: 'WEP', label: 'Old WEP key' },
];

/**
 * Wi-Fi QR Code (English only; see src/catalogue).
 *
 * The network's name and password go into the WIFI: text phones read, with
 * the escaping that names and passwords containing ; , : \ or " need.
 */
export default function Tool() {
  useSeo('wifi-qr', copy);
  const [ssid, setSsid] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [security, setSecurity] = createSignal<WifiSecurity>('WPA');
  const [hidden, setHidden] = createSignal(false);

  const net = () => ({ ssid: ssid(), password: password(), security: security(), hidden: hidden() });
  const payload = createMemo(() => (ssid() === '' ? '' : wifiPayload(net())));
  const warnings = createMemo(() => (ssid() === '' ? [] : wifiWarnings(net())));

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="wifi-qr" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <div class="mt-8 space-y-4 rounded border border-border bg-surface p-4">
        <TextField id="wifi-ssid" label="Network name" value={ssid()} onInput={setSsid} placeholder="As your phone lists it, e.g. Home-5G" />
        <CalcModes label="How do people join?" value={security()} onChange={setSecurity} options={JOIN} />
        <Show when={security() !== 'nopass'}>
          <TextField id="wifi-password" label="Wi-Fi password" value={password()} onInput={setPassword} mono />
        </Show>
        <CheckField id="wifi-hidden" label="The network is hidden (it does not appear in the list of networks)" checked={hidden()} onChange={setHidden} />
      </div>
      <Show when={warnings().length > 0}>
        <div class="mt-4 space-y-1 rounded border border-border bg-surface p-3 text-sm text-fg" role="status">
          <For each={warnings()}>{(w) => <p>{w}</p>}</For>
        </div>
      </Show>
      <Show when={payload()}>
        <p class="mt-4 text-xs text-muted">
          The code holds: <code class="break-all font-mono text-fg">{payload()}</code>
        </p>
      </Show>
      <QrResult
        payload={payload()}
        empty="Type the network name and the code appears here."
        alt={`Wi-Fi QR code for the network ${ssid()}`}
        name={`wifi-${ssid().replace(/[^\w-]+/g, '-').slice(0, 40) || 'network'}`}
      />
      <ToolContent route="wifi-qr" copy={copy} />
    </main>
  );
}
