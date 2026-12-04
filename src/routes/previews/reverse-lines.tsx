import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['1 first', '2 second', '3 third', '4 last']} after={[{ t: '4 last', hi: true }, '3 third', '2 second', '1 first']} />;
}
