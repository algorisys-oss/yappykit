import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['Ana', 'Ben', 'Cleo', 'Dev', 'Eli']} after={[{ t: 'Dev', hi: true }, 'Ana', { t: 'Eli', hi: true }, 'Cleo', 'Ben']} />;
}
