/**
 * The files a viewer was given, as named text. A ZIP is opened in place and
 * only the entries the viewer wants are unpacked, so a Google Takeout archive
 * of several gigabytes costs its directory and one history file. Other files
 * are read whole: the user chose them.
 */
import { blobSource, extractEntry, listArchive } from '../archive/unzip';
import { netflixReport, type NetflixReport } from './netflix';
import { spotifyReport, type SpotifyReport } from './spotify';
import { youtubeReport, type YoutubeReport } from './youtube';
import { instagramReport, type InstagramReport } from './instagram';
import { timelineReport, type TimelineReport } from './timeline';
import { baseName, type NamedText } from './stats';

export type ExportKind = 'spotify' | 'netflix' | 'youtube' | 'instagram' | 'timeline';

export const WANTED: Record<ExportKind, RegExp> = {
  spotify: /^Streaming_?History.*\.json$/i,
  netflix: /^ViewingActivity\.csv$/i,
  youtube: /^watch-history\.(json|html)$/i,
  instagram: /^(followers(_\d+)?|following)\.(json|html)$/i,
  // Takeout's monthly semantic files are named like 2019_JANUARY.json.
  timeline: /^(Records|Timeline|location-history)\.json$|^\d{4}_[A-Z]+\.json$/i,
};

/** One history file can be large, but not this large. */
const ENTRY_LIMIT = 512 * 1024 * 1024;

async function isZip(f: Blob & { name: string }): Promise<boolean> {
  if (/\.zip$/i.test(f.name)) return true;
  const head = new Uint8Array(await f.slice(0, 2).arrayBuffer());
  return head[0] === 0x50 && head[1] === 0x4b;
}

export async function readExportFiles(files: readonly (Blob & { name: string })[], want: RegExp): Promise<NamedText[]> {
  const out: NamedText[] = [];
  const utf8 = new TextDecoder();
  for (const f of files) {
    if (!(await isZip(f))) {
      out.push({ name: f.name, text: await f.text() });
      continue;
    }
    const src = blobSource(f);
    const listing = await listArchive(src);
    for (const e of listing.entries) {
      if (e.isDir || e.unsafe || !want.test(baseName(e.name))) continue;
      out.push({ name: e.name, text: utf8.decode(await extractEntry(src, e, { limit: ENTRY_LIMIT })) });
    }
  }
  return out;
}

/** The report each kind produces. */
export interface ReportOf { spotify: SpotifyReport; netflix: NetflixReport; youtube: YoutubeReport; instagram: InstagramReport; timeline: TimelineReport }

export interface ExportJob { kind: ExportKind; files: (Blob & { name: string })[] }
export type ExportResult =
  | { kind: 'spotify'; report: SpotifyReport }
  | { kind: 'netflix'; report: NetflixReport }
  | { kind: 'youtube'; report: YoutubeReport }
  | { kind: 'instagram'; report: InstagramReport }
  | { kind: 'timeline'; report: TimelineReport };

export async function runExportJob(job: ExportJob): Promise<ExportResult> {
  const texts = await readExportFiles(job.files, WANTED[job.kind]);
  switch (job.kind) {
    case 'spotify': return { kind: 'spotify', report: spotifyReport(texts) };
    case 'youtube': return { kind: 'youtube', report: youtubeReport(texts) };
    case 'instagram': return { kind: 'instagram', report: instagramReport(texts) };
    case 'timeline': return { kind: 'timeline', report: timelineReport(texts) };
    case 'netflix': {
      const csv = texts.find((t) => WANTED.netflix.test(baseName(t.name))) ?? texts.find((t) => /\.csv$/i.test(t.name));
      if (!csv) throw new Error('No ViewingActivity.csv here. It is in the CONTENT_INTERACTION folder of the Netflix export; you can drop the whole ZIP.');
      return { kind: 'netflix', report: netflixReport(csv) };
    }
  }
}
