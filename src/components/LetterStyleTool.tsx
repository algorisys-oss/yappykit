import { createSignal } from 'solid-js';
import { SegmentedControl } from '../lib/zen';
import TransformTool from './TransformTool';
import { styleText, type LetterStyle } from '@core/text/letter-styles';

/**
 * The body of the "fancy letters" tools (bold, italic, cursive, bubble, small
 * caps, strike-through, upside-down): text in, styled text out, with a picker
 * when the tool offers more than one look. Each page passes the styles it is
 * about, so one page never turns into the all-styles generator.
 *
 * Imports zen, so only tool routes may import it.
 */

/**
 * The warning every one of these pages owes its visitors: the output is not a
 * font, and it costs people who listen to the page or use a sparse font.
 */
export function LetterStyleNote() {
  return (
    <p class="text-sm text-muted">
      These are lookalike symbols, not a font. Screen readers read them badly or skip them, and some apps and fonts
      show them as empty boxes. Keep plain letters for names and anything people must be able to read.
    </p>
  );
}

export default function LetterStyleTool(props: {
  /** Prefix for element ids and the download's file name. */
  id: string;
  /** The looks this page offers, first one picked, with the short name the picker shows. */
  styles: readonly { id: LetterStyle; label: string }[];
  /** Accessible name of the picker, e.g. "Bold style". */
  pickerLabel?: string;
  placeholder?: string;
  outputLabel: string;
}) {
  const [style, setStyle] = createSignal<LetterStyle>(props.styles[0]!.id);
  const options = () => props.styles.map((s) => ({ value: s.id, label: s.label }));

  return (
    <div class="space-y-4">
      <TransformTool
        id={props.id}
        inputLabel="Text"
        outputLabel={props.outputLabel}
        placeholder={props.placeholder}
        mono={false}
        transform={(s) => styleText(s, style())}
        options={
          props.styles.length > 1 ? (
            <SegmentedControl
              aria-label={props.pickerLabel ?? 'Style'}
              options={options()}
              value={style()}
              onChange={setStyle}
            />
          ) : undefined
        }
      />
      <LetterStyleNote />
    </div>
  );
}
