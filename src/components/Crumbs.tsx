import { A } from '@solidjs/router';
import { For } from 'solid-js';
import { useI18n } from '../i18n/runtime';

export interface Crumb {
  label: string;
  /** Absent on the last crumb, which is the page itself. */
  href?: string;
}

/**
 * The trail from the home page down to this page. Every page passes the whole
 * trail, itself last, so a visitor sees where they are and can step back up
 * one level. Mirrored by crumbs() in src/prerender/body.ts, and the same trail
 * goes into the BreadcrumbList structured data in src/prerender/head.ts.
 */
export default function Crumbs(props: { items: Crumb[]; class?: string }) {
  const { m } = useI18n();
  return (
    <nav aria-label={m.common.breadcrumbLabel}>
      <ol class={`yk-crumbs ${props.class ?? ''}`}>
        <For each={props.items}>
          {(c) => <li>{c.href ? <A href={c.href}>{c.label}</A> : <span aria-current="page">{c.label}</span>}</li>}
        </For>
      </ol>
    </nav>
  );
}
