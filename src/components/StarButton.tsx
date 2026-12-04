import { useI18n } from '../i18n/runtime';
import type { AnyToolKey } from '../i18n/routes';
import { isStarred, toggleStar } from '../lib/hand';

/** Puts a tool in "your hand", or takes it out. Kept in this browser only. */
export default function StarButton(props: { tool: AnyToolKey; title: string }) {
  const { m, fmt } = useI18n();
  const on = () => isStarred(props.tool);
  return (
    <button
      type="button"
      class="yk-star"
      aria-pressed={on()}
      aria-label={fmt(on() ? m.landing.starRemove : m.landing.starAdd, { tool: props.title })}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleStar(props.tool);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z" />
      </svg>
    </button>
  );
}
