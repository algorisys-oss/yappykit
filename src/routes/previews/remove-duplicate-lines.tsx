import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['apple', 'pear', 'apple', 'fig', 'pear']} after={['apple', 'pear', 'fig', { t: '2 removed', hi: true }]} />;
}
