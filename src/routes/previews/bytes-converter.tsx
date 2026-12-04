import { ConvertPicture } from './convert-kit';

/** A 1 TB drive in decimal and binary units: why it shows as 931 GB. */
export function Preview() {
  return <ConvertPicture from={['1', 'TB']} to={[['931.3', 'GiB'], ['1,000', 'GB'], ['0.909', 'TiB']]} />;
}
