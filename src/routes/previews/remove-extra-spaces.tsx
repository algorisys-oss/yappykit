import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['one   two', '  three', 'four  five ']} after={[{ t: 'one two', hi: true }, { t: 'three', hi: true }, { t: 'four five', hi: true }]} />;
}
