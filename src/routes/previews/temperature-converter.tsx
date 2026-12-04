import { ConvertPicture } from './convert-kit';

/** A mild day in Fahrenheit and kelvin. */
export function Preview() {
  return <ConvertPicture from={['20', '°C']} to={[['68', '°F'], ['293.15', 'K'], ['527.67', '°R']]} />;
}
