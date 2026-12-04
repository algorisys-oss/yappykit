import { serve } from '../workers/once';
import { readExif } from './exif-view';

/** Parses a photo's metadata off the main thread. In: the file. Out: exifr's tag object, or undefined. */
serve<Blob, Awaited<ReturnType<typeof readExif>>>(readExif);
