/**
 * The SVG work the pages hand to a worker, as one request type.
 *
 * Parsing is linear, but an exported map or illustration can be tens of
 * megabytes of path data, and that should not freeze the page. Past
 * MAX_SVG_CHARS the job refuses: the tab would spend more memory holding the
 * tree than a phone can spare, and a browser will struggle to draw it anyway.
 */
import { inspectSvg, type SvgInspection } from './inspect';
import { optimizeSvg, type OptimizeResult } from './optimize';
import { sizedSvg } from './size';

export const MAX_SVG_CHARS = 30_000_000;

export type SvgRequest =
  | { op: 'inspect'; text: string }
  | { op: 'optimize'; text: string; precision: number | null }
  | { op: 'size'; text: string; width: number; height: number };

export type SvgReply =
  | { op: 'inspect'; result: SvgInspection }
  | { op: 'optimize'; result: OptimizeResult }
  | { op: 'size'; result: string };

export function svgJob(req: SvgRequest): SvgReply {
  if (req.text.length > MAX_SVG_CHARS) {
    throw new Error(`This SVG is larger than ${MAX_SVG_CHARS / 1_000_000} MB of text, which is more than this page will parse.`);
  }
  switch (req.op) {
    case 'inspect':
      return { op: 'inspect', result: inspectSvg(req.text) };
    case 'optimize':
      return { op: 'optimize', result: optimizeSvg(req.text, { precision: req.precision }) };
    case 'size':
      return { op: 'size', result: sizedSvg(req.text, req.width, req.height) };
  }
}
