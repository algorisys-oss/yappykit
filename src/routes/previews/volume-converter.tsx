import { ConvertPicture } from './convert-kit';

/** A US gallon in litres, fluid ounces and cups. */
export function Preview() {
  return <ConvertPicture from={['1', 'US GAL']} to={[['3.785', 'l'], ['128', 'fl oz'], ['16', 'cups']]} />;
}
