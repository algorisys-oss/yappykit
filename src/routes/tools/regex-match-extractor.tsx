import ToolHero from '../../components/ToolHero';
import RegexListTool from '../../components/RegexListTool';
import { CalcSelect } from '../../components/CalcExtras';
import { Preview } from '../previews/regex-match-extractor';
import ToolContent from '../tool-content';
import { useSeo } from '../../lib/seo';
import copy from '../../catalogue/regex-match-extractor/copy';

const PATTERN = 'order #(\\d+)';

const TEXT = [
  '2026-11-02 09:14 order #1042 paid by ana@example.com',
  '2026-11-02 09:20 order #1043 refunded',
  '2026-11-03 11:02 order #1044 paid by li@example.org',
  '2026-11-03 16:47 order #1045 paid by ana@example.com',
].join('\n');

/** Regex Match Extractor (English only; see src/catalogue). */
export default function Tool() {
  useSeo('regex-match-extractor', copy);

  return (
    <main class="mx-auto max-w-2xl px-6 py-12">
      <ToolHero title={copy.heroTitle} tool="regex-match-extractor" preview={Preview}>
        {copy.heroNote}
      </ToolHero>
      <RegexListTool
        tool="regex-match-extractor"
        mode="extract"
        pattern={PATTERN}
        text={TEXT}
        outputLabel="Matches, one per line"
        noun={['match', 'matches']}
        patternHint="Every match is listed. Put brackets around the part you want, then choose that group under Keep."
        options={(choices, group, setGroup) => (
          <CalcSelect
            id="regex-match-extractor-group"
            label="Keep"
            value={group()}
            onChange={setGroup}
            options={choices}
            hint="A group that took no part in a match adds no line."
          />
        )}
      />
      <ToolContent route="regex-match-extractor" copy={copy} />
    </main>
  );
}
