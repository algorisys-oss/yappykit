import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/image-pixelate';
import copy from '../../catalogue/image-pixelate/copy';
import { useI18n } from '../../i18n/runtime';

/** Pixelate Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  const { path } = useI18n();
  return (
    <ImageEffectTool
      tool="image-pixelate"
      copy={copy}
      preview={Preview}
      effect="pixelate"
      suffix="pixelated"
      presets={[
        { label: 'Light', value: 1.5, hint: 'Small blocks. The picture is still easy to make out.' },
        { label: 'Retro 8-bit look', value: 3, hint: 'Chunky squares like an old video game sprite.' },
        { label: 'Heavy', value: 6, hint: 'A few big blocks of colour. Only broad shapes are left.' },
      ]}
      initial={1}
      fineTune={{ label: 'Block size, % of the long side', min: 0.5, max: 15, step: 0.5, unit: '%', read: (p) => p, write: (n) => n }}
      note={
        <>
          Pixelating is not a safe way to hide a face, a name or a number. Short text and anything from a small list
          of candidates can be matched back from the blocks. To hide something for good, cover it with a solid box
          in{' '}
          <a href={path('redact')} class="text-accent underline">
            Redact a document or photo
          </a>{' '}
          or{' '}
          <a href={path('image-redact')} class="text-accent underline">
            Redact an Image
          </a>
          .
        </>
      }
    />
  );
}
