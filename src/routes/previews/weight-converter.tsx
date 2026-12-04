import { ConvertPicture } from './convert-kit';

/** One kilogram in pounds, ounces and grams. */
export function Preview() {
  return <ConvertPicture from={['1', 'KG']} to={[['2.205', 'lb'], ['35.27', 'oz'], ['1,000', 'g']]} />;
}
