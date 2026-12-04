import { A } from '@solidjs/router';
import { Show } from 'solid-js';
import { TOOL_PREVIEWS } from '../routes/tool-previews';
import type { Tool } from '../lib/tools';
import { useI18n } from '../i18n/runtime';
import { categoryLabel, categoryStyle } from '../lib/categories';
import StarButton from './StarButton';

/**
 * One tool as a card from its category's deck (docs/DESIGN.md): the colour
 * band names the deck and the tool, then its picture and blurb, then Open and
 * the star. The title is the link and stretches over the whole card; the star
 * sits above it so starring never opens the tool.
 *
 * Mirrored by toolCard() in src/prerender/body.ts.
 */
export default function ToolCard(props: { tool: Tool; class?: string; style?: string }) {
  const Preview = TOOL_PREVIEWS[props.tool.key];
  const { m } = useI18n();
  return (
    <article class={`yk-card ${props.class ?? ''}`} style={`${categoryStyle(props.tool.category)};${props.style ?? ''}`}>
      <div class="yk-card-band">
        <span class="yk-card-kicker">{categoryLabel(m, props.tool.category)}</span>
        <A href={props.tool.href} class="yk-card-title">
          {props.tool.title}
        </A>
      </div>
      <Show when={Preview}>
        {(P) => (
          <div class="yk-card-preview" aria-hidden="true">
            {P()()}
          </div>
        )}
      </Show>
      <p class="yk-card-blurb">{props.tool.blurb}</p>
      <div class="yk-card-foot">
        <span>
          {m.landing.openTool} <span aria-hidden="true">→</span>
          <Show when={props.tool.beta}>
            <span class="yk-tag">{m.common.betaLabel}</span>
          </Show>
        </span>
        <StarButton tool={props.tool.key} title={props.tool.title} />
      </div>
    </article>
  );
}
