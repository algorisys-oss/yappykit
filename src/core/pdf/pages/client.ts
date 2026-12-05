/**
 * The page tools' side of pages.worker.ts. pdf-lib parses and writes there, so
 * a large PDF never freezes the page; a browser without workers runs the same
 * functions here instead, through runOnce's fallback.
 *
 * The bytes are copied to the worker, not transferred: the page keeps its copy
 * so the visitor can change the selection and run again.
 */
import { runOnce, workerOrNull } from '../../workers/once';
import type { Inspection } from './build';
import type { Step } from './plan';

export type { Inspection } from './build';

export type PagesRequest =
  | { op: 'inspect'; bytes: Uint8Array }
  | { op: 'build'; sources: Uint8Array[]; plans: Step[][] };

export type PagesReply = Inspection | Uint8Array[];

const make = workerOrNull(() => new Worker(new URL('./pages.worker.ts', import.meta.url), { type: 'module' }));

async function here(req: PagesRequest): Promise<PagesReply> {
  const { inspectPdf, buildPdfs } = await import('./build');
  return req.op === 'inspect' ? inspectPdf(req.bytes) : buildPdfs(req.sources, req.plans);
}

export function inspect(bytes: Uint8Array): Promise<Inspection> {
  return runOnce<PagesRequest, PagesReply>(make, { op: 'inspect', bytes }, { fallback: here }) as Promise<Inspection>;
}

/** One PDF per plan. */
export function build(sources: Uint8Array[], plans: Step[][]): Promise<Uint8Array[]> {
  return runOnce<PagesRequest, PagesReply>(make, { op: 'build', sources, plans }, { fallback: here }) as Promise<
    Uint8Array[]
  >;
}
