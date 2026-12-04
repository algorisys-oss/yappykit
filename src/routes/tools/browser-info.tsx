import { createSignal, onCleanup, onMount } from 'solid-js';
import ToolHero from '../../components/ToolHero';
import CalcTool, { type CalcSection } from '../../components/CalcTool';
import { Preview } from '../previews/browser-info';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import { detectCapabilities, probeEd25519 } from '@core/capability';
import { browserReport, type BrowserSnapshot } from '@core/useragent/report';
import copy from '../../catalogue/browser-info/copy';

/** Reads this browser. Only ever called after mount: the prerenderer has no window. */
function read(): BrowserSnapshot {
  const media = (q: string) => window.matchMedia?.(q).matches ?? false;
  return {
    userAgent: navigator.userAgent,
    screen: { width: screen.width, height: screen.height },
    viewport: { width: window.innerWidth, height: window.innerHeight },
    devicePixelRatio: window.devicePixelRatio,
    languages: navigator.languages?.length ? navigator.languages : navigator.language ? [navigator.language] : [],
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? '',
    colorScheme: media('(prefers-color-scheme: dark)') ? 'dark' : media('(prefers-color-scheme: light)') ? 'light' : null,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    coarsePointer: media('(pointer: coarse)'),
    cookiesEnabled: navigator.cookieEnabled,
    online: navigator.onLine,
    cores: navigator.hardwareConcurrency || undefined,
    capabilities: detectCapabilities(),
  };
}

/** Browser Info (English only; see src/catalogue). */
export default function Tool() {
  useSeo('browser-info', copy);
  const [snapshot, setSnapshot] = createSignal<BrowserSnapshot | null>(null);

  onMount(() => {
    const refresh = () => setSnapshot(read());
    refresh();
    // Ed25519 support is only known by trying it, so the list is read again once the probe answers.
    void probeEd25519().then(refresh);
    // The values that change while the page is open: window size, zoom, network and theme.
    const scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    window.addEventListener('resize', refresh);
    window.addEventListener('online', refresh);
    window.addEventListener('offline', refresh);
    scheme?.addEventListener('change', refresh);
    onCleanup(() => {
      window.removeEventListener('resize', refresh);
      window.removeEventListener('online', refresh);
      window.removeEventListener('offline', refresh);
      scheme?.removeEventListener('change', refresh);
    });
  });

  function compute(): CalcSection[] | null {
    const s = snapshot();
    return s ? browserReport(s) : null;
  }

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="browser-info" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <CalcTool id="browser-info" compute={compute} empty="Reading your browser...">
        <p class="m-0 text-sm text-muted">
          Read from this browser on this page, and updated as you resize the window or go offline. None of it is sent anywhere. Use Copy all
          results at the bottom to paste the lot into a bug report.
        </p>
      </CalcTool>
      <ToolContent route="browser-info" copy={copy} />
    </main>
  );
}
