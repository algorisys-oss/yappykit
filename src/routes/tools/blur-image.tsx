import ImageEffectTool from '../../components/ImageEffectTool';
import { Preview } from '../previews/blur-image';
import copy from '../../catalogue/blur-image/copy';
import { useI18n } from '../../i18n/runtime';

/** Blur Image (English only; see src/catalogue). The page is presets on the shared image-effect shell. */
export default function Tool() {
  const { path } = useI18n();
  return (
    <ImageEffectTool
      tool="blur-image"
      copy={copy}
      preview={Preview}
      effect="blur"
      suffix="blur"
      presets={[
        { label: 'Soft', value: 0.3, hint: 'Takes the edge off. Good for a busy background behind text.' },
        { label: 'Frosted', value: 1, hint: 'Shapes and colours stay; detail is gone.' },
        { label: 'Heavy', value: 3, hint: 'Only broad patches of colour are left.' },
      ]}
      initial={1}
      fineTune={{ label: 'Blur radius, % of the long side', min: 0.1, max: 5, step: 0.1, unit: '%', read: (p) => p, write: (n) => n }}
      note={
        <>
          Blur is not a safe way to hide a face, a name or a number. A light blur can sometimes be partly undone, and
          short text such as a card number can be guessed back from it. To hide something for good, cover it with a solid
          box in{' '}
          <a href={path('redact')} class="text-accent underline">
            Redact a document or photo
          </a>
          .
        </>
      }
    />
  );
}
