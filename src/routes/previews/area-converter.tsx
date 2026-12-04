import { ConvertPicture } from './convert-kit';

/** An acre in square metres, square feet and hectares. */
export function Preview() {
  return <ConvertPicture from={['1', 'ACRE']} to={[['4,047', 'm²'], ['43,560', 'ft²'], ['0.405', 'ha']]} />;
}
