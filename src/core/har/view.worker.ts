import { serve } from '../workers/once';
import { readHar, type HarView } from './view';

/** Parses one HAR off the main thread: a recording with bodies runs to hundreds of MB. In: the file. Out: the rows, bodies cut. */
serve<Blob, HarView>(async (file) => readHar(await file.text()));
