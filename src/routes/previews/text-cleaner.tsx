import { LinesPreview } from './lines-kit';

export function Preview() {
  return <LinesPreview before={['<b>Hi</b>', '𝐁𝐨𝐥𝐝  text', '“quoted”']} after={[{ t: 'Hi', hi: true }, { t: 'Bold text', hi: true }, { t: '"quoted"', hi: true }]} />;
}
