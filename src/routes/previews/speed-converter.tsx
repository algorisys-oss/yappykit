import { ConvertPicture } from './convert-kit';

/** Motorway speed in miles per hour, metres per second and knots. */
export function Preview() {
  return <ConvertPicture from={['100', 'KM/H']} to={[['62.14', 'mph'], ['27.78', 'm/s'], ['54', 'kn']]} />;
}
