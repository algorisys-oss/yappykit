import { serve } from '../workers/once';
import { runExportJob, type ExportJob, type ExportResult } from './read';

/** Unzips and parses a data export off the main thread: histories run to hundreds of thousands of rows. */
serve<ExportJob, ExportResult>(runExportJob);
