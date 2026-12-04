import { ConvertPicture } from './convert-kit';

/** One mile in kilometres, feet and yards. */
export function Preview() {
  return <ConvertPicture from={['1', 'MILE']} to={[['1.609', 'km'], ['5,280', 'ft'], ['1,760', 'yd']]} />;
}
