import { createEffect, onCleanup, onMount } from 'solid-js';

/**
 * The iframe the playgrounds and HTML to PDF run code in. See
 * core/playground/srcdoc for the two locks (opaque-origin sandbox, no-network
 * CSP). This component adds the third thing only the parent page can do:
 * notice when the code navigates its own frame away (a script setting
 * location, say), stop it there, and say so. A navigation is the one request a
 * Content-Security-Policy inside the page cannot block.
 *
 * The document reports "left" from its pagehide event, tagged with the run's
 * token. When this page replaces the document itself the token has already
 * changed, so only a departure the code caused is acted on.
 */

export interface ConsoleEntry {
  level: 'log' | 'info' | 'warn' | 'error' | 'debug' | 'clear';
  text: string;
}

export interface SandboxApi {
  print(): void;
}

const STOPPED =
  '<!DOCTYPE html><meta charset="utf-8"><p style="font:14px system-ui;padding:1rem">Stopped: the code tried to leave this preview.</p>';

export default function SandboxFrame(props: {
  srcdoc: string;
  token: string;
  sandbox: string;
  title: string;
  class?: string;
  onConsole?: (e: ConsoleEntry) => void;
  onLeft?: () => void;
  api?: (api: SandboxApi) => void;
}) {
  let frame!: HTMLIFrameElement;
  let stopped = false;

  createEffect(() => {
    stopped = false;
    frame.srcdoc = props.srcdoc;
  });

  function onMessage(e: MessageEvent) {
    if (e.source !== frame.contentWindow) return;
    const d = e.data as { source?: string; token?: string; level?: string; text?: string };
    if (d?.source !== 'yk-playground' || d.token !== props.token) return;
    if (d.level === 'left') {
      if (stopped) return;
      stopped = true;
      frame.srcdoc = STOPPED;
      props.onLeft?.();
      return;
    }
    props.onConsole?.({ level: (d.level ?? 'log') as ConsoleEntry['level'], text: String(d.text ?? '') });
  }

  onMount(() => {
    window.addEventListener('message', onMessage);
    props.api?.({
      print: () => frame.contentWindow?.postMessage({ source: 'yk-print', token: props.token }, '*'),
    });
  });
  onCleanup(() => window.removeEventListener('message', onMessage));

  return (
    <iframe
      ref={frame}
      title={props.title}
      sandbox={props.sandbox}
      referrerpolicy="no-referrer"
      class={props.class ?? 'box-border h-80 w-full rounded border border-border bg-bg'}
    />
  );
}
