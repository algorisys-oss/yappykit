import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['   apple', 'pear    ', '  fig  ']} after={[{ t: 'apple', hi: true }, { t: 'pear', hi: true }, { t: 'fig', hi: true }]} />;
}
