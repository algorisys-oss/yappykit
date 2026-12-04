import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['apple', 'pear', 'fig', 'plum']} after={[{ t: '1. apple', hi: true }, { t: '2. pear', hi: true }, { t: '3. fig', hi: true }, { t: '4. plum', hi: true }]} />;
}
