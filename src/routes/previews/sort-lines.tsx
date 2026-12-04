import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['pear', 'item 10', 'apple', 'item 2', 'fig']} after={[{ t: 'apple', hi: true }, 'fig', 'item 2', 'item 10', 'pear']} />;
}
