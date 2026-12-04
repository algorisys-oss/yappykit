import { A, useLocation } from '@solidjs/router';
import { Show, onMount, type JSX } from 'solid-js';
import { useI18n } from '../i18n/runtime';
import { categoryRouteKey, isTool, resolveRoute, toolCategory, type AnyToolKey } from '../i18n/routes';
import { isBeta } from '../lib/tool-status';
import { categoryStyle } from '../lib/categories';
import { deliverHeldFile } from '../lib/handoff';
import { noteVisit } from '../lib/hand';
import StarButton from './StarButton';

/**
 * Tool-page header (docs/DESIGN.md): crumb chips back to the board and the
 * deck, the tool's picture on a tilted seal in its category's colour, then the
 * title and its one-line description. The tool itself stays a calm "play mat"
 * below; no board-game words go inside its controls.
 *
 * On mount it also notes the visit for "your hand", and hands over a file that
 * was dropped on the home page's START square for this tool (lib/handoff).
 *
 * The tool is read from the URL; `tool` overrides that where a page wants to
 * be explicit. It is what drives the Beta label (../lib/tool-status), the
 * crumbs and the seal's colour.
 * Mirrored by toolHero() in src/prerender/body.ts.
 */
export default function ToolHero(props: {
  title: string;
  tool?: AnyToolKey;
  preview?: () => JSX.Element;
  children: JSX.Element;
}) {
  const { m, path } = useI18n();
  const location = useLocation();
  const tool = (): AnyToolKey | null => {
    if (props.tool) return props.tool;
    const key = resolveRoute(location.pathname)?.key;
    return key && isTool(key) ? key : null;
  };
  const beta = () => {
    const t = tool();
    return t ? isBeta(t) : false;
  };
  const category = () => {
    const t = tool();
    return t ? toolCategory(t) : null;
  };
  let el!: HTMLElement;

  onMount(() => {
    const t = tool();
    if (!t) return;
    noteVisit(t);
    void deliverHeldFile(el.closest('main') ?? document.body, t);
  });

  return (
    <header ref={el} style={category() ? categoryStyle(category()!) : undefined}>
      <nav aria-label={m.common.breadcrumbHome}>
        <ol class="yk-crumbs text-muted">
          <li>
            <A href={path('home')}>{m.common.breadcrumbHome}</A>
          </li>
          <Show when={category()}>
            {(c) => (
              <li>
                <A href={path(categoryRouteKey(c()))}>{m.categories.names[c()]}</A>
              </li>
            )}
          </Show>
        </ol>
      </nav>
      <div class="flex items-center gap-5">
        <Show when={props.preview}>
          {(P) => (
            <div aria-hidden="true" class="yk-seal">
              {P()()}
            </div>
          )}
        </Show>
        <div class="min-w-0 flex-1">
          <div class="flex items-start gap-3">
            <h1 class="yk-display yk-tool-title flex flex-wrap items-center gap-x-3 gap-y-1">
              {props.title}
              <Show when={beta()}>
                <span class="yk-tag text-sm">{m.common.betaLabel}</span>
              </Show>
            </h1>
            <Show when={tool()}>
              {(t) => (
                <span class="ms-auto mt-1">
                  <StarButton tool={t()} title={props.title} />
                </span>
              )}
            </Show>
          </div>
          <p class="mb-0 mt-2 max-w-prose text-sm text-muted">{props.children}</p>
          <Show when={beta()}>
            <p class="mb-0 mt-2 max-w-prose text-xs text-muted" data-beta-note>
              {m.common.betaNote}
            </p>
          </Show>
        </div>
      </div>
    </header>
  );
}
