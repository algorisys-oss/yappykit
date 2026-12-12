// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readExportFiles, WANTED } from './read';
import { zip } from '../archive/zip';

describe('readExportFiles', () => {
  it('unpacks only the wanted entries from a ZIP, and reads plain files whole', async () => {
    const enc = new TextEncoder();
    const archive = zip([
      { name: 'Spotify Account Data/StreamingHistory_music_0.json', bytes: enc.encode('[1]') },
      { name: 'Spotify Account Data/Userdata.json', bytes: enc.encode('{}') },
    ]);
    const z = Object.assign(new Blob([archive as BlobPart]), { name: 'my_spotify_data.zip' });
    const plain = Object.assign(new Blob(['x']), { name: 'notes.txt' });
    const got = await readExportFiles([z, plain], WANTED.spotify);
    expect(got).toEqual([{ name: 'Spotify Account Data/StreamingHistory_music_0.json', text: '[1]' }, { name: 'notes.txt', text: 'x' }]);
  });
});
