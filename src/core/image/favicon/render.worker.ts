import { serve } from '../../workers/once';
import { renderIcons, type RenderRequest, type RenderedIcon } from './render';

/** Draws and encodes every icon size off the main thread. In: RenderRequest. Out: PNG bytes per job. */
serve<RenderRequest, RenderedIcon[]>(
  (r) => renderIcons(r, (w, h) => new OffscreenCanvas(w, h)),
  (icons) => icons.map((i) => i.bytes.buffer as ArrayBuffer),
);
