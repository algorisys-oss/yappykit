import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readMetadata } from './read';

describe('readMetadata', () => {
  it('shows the time the camera wrote, whatever the time zone of the browser', async () => {
    // EXIF times carry no zone, so exifr reads them as local time. Turning that
    // into UTC moved the photo by the browser's offset (14:30 became 09:00 in India).
    const file = new Blob([readFileSync(resolve(__dirname, '../../../tests/e2e/fixtures/exif-gps.jpg'))]);
    const taken = (await readMetadata(file)).fields.find((f) => f.label === 'Taken');
    expect(taken?.value).toMatch(/ 14:30:/);
  });
});
