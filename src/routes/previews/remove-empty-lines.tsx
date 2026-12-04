import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['apple', '', 'pear', '', 'fig']} after={['apple', 'pear', 'fig', { t: '2 removed', hi: true }]} />;
}
