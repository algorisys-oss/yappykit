import { describe, expect, it } from 'vitest';
import { spotifyReport } from './spotify';
import { netflixReport, showOf } from './netflix';
import { youtubeReport } from './youtube';
import { instagramReport, usernameOf } from './instagram';

const f = (name: string, text: string) => ({ name, text });

describe('spotify', () => {
  const account = f('StreamingHistory_music_0.json', JSON.stringify([
    { endTime: '2025-03-01 10:00', artistName: 'A', trackName: 'One', msPlayed: 200_000 },
    { endTime: '2025-03-01 10:05', artistName: 'A', trackName: 'Two', msPlayed: 100_000 },
    { endTime: '2026-01-02 22:00', artistName: 'B', trackName: 'Three', msPlayed: 10_000 },
  ]));
  const extended = f('Streaming_History_Audio_2026_1.json', JSON.stringify([
    { ts: '2026-01-03T22:00:00Z', ms_played: 400_000, master_metadata_track_name: 'Three', master_metadata_album_artist_name: 'B' },
    { ts: '2026-01-04T08:00:00Z', ms_played: 600_000, master_metadata_track_name: null, episode_name: 'Ep 1', episode_show_name: 'Pod' },
  ]));

  it('reads both export kinds and ranks artists by time listened', () => {
    const r = spotifyReport([account, extended]);
    expect(r.years).toEqual([2026, 2025]);
    const all = r.summaries.all!;
    expect(all.topArtists.map((a) => a.name)).toEqual(['B', 'A']);
    expect(all.topArtists[0]).toMatchObject({ ms: 410_000, plays: 1 });
    // Music 710 s plus a 600 s podcast.
    expect(all.ms).toBe(1_310_000);
    expect(all.podcastMs).toBe(600_000);
  });

  it('counts a play only from 30 seconds, as Spotify does', () => {
    expect(spotifyReport([account]).summaries['2026']!.plays).toBe(0);
  });

  it('says plainly when no listening history is in the files', () => {
    expect(() => spotifyReport([f('Userdata.json', '{}')])).toThrow(/StreamingHistory/);
  });
});

describe('netflix', () => {
  const csv = [
    'Profile Name,Start Time,Duration,Attributes,Title,Supplemental Video Type,Device Type,Bookmark,Latest Bookmark,Country',
    'Sam,2025-05-01 20:00:00,00:45:00,,"Stranger Things: Season 4: Chapter One: The Hellfire Club",,TV,00:45:00,00:45:00,IN (India)',
    'Sam,2025-05-02 21:00:00,00:50:00,,"Stranger Things: Season 4: Chapter Two",,TV,00:50:00,00:50:00,IN (India)',
    'Sam,2025-05-03 21:00:00,02:10:00,,"Mission: Impossible",,Phone,02:10:00,02:10:00,IN (India)',
    'Sam,2025-05-03 22:00:00,00:01:00,,"Some Trailer",TRAILER,TV,00:01:00,00:01:00,IN (India)',
    'Kid,2026-01-01 09:00:00,00:20:00,,"Bluey: Season 1: Magic Xylophone",,Tablet,00:20:00,00:20:00,IN (India)',
  ].join('\n');

  it('groups episodes by show, leaves films alone, and skips trailers', () => {
    const r = netflixReport(f('ViewingActivity.csv', csv));
    expect(r.profiles).toEqual(['Kid', 'Sam']);
    const sam = r.summaries['Sam|all']!;
    expect(sam.topShows).toEqual([{ name: 'Mission: Impossible', seconds: 7800, views: 1 }, { name: 'Stranger Things', seconds: 5700, views: 2 }]);
    expect(sam.views).toBe(3);
    expect(r.summaries['all|2026']!.views).toBe(1);
  });

  it('reads the show from an episode title', () => {
    expect(showOf('The Crown: Limited Series: Part 1')).toBe('The Crown');
    expect(showOf('Mission: Impossible')).toBe('Mission: Impossible');
  });

  it('explains that the quick Title,Date list has no watch times', () => {
    expect(() => netflixReport(f('NetflixViewingHistory.csv', 'Title,Date\n"Bluey: Season 1",1/2/26'))).toThrow(/no watch times/);
  });

  it('refuses a CSV that is not viewing activity', () => {
    expect(() => netflixReport(f('x.csv', 'a,b\n1,2'))).toThrow(/ViewingActivity/);
  });
});

describe('youtube', () => {
  const json = f('watch-history.json', JSON.stringify([
    { header: 'YouTube', title: 'Watched Cats', titleUrl: 'https://www.youtube.com/watch?v=1', subtitles: [{ name: 'Pets', url: 'u' }], time: '2026-01-01T10:00:00Z' },
    { header: 'YouTube', title: 'Watched Cats', titleUrl: 'https://www.youtube.com/watch?v=1', subtitles: [{ name: 'Pets', url: 'u' }], time: '2026-01-02T10:00:00Z' },
    { header: 'YouTube', title: 'Watched Ad', titleUrl: 'https://www.youtube.com/watch?v=2', time: '2026-01-02T10:00:00Z', details: [{ name: 'From Google Ads' }] },
    { header: 'YouTube', title: 'Watched https://www.youtube.com/watch?v=3', titleUrl: 'https://www.youtube.com/watch?v=3', time: '2025-01-02T10:00:00Z' },
  ]));

  it('ranks channels and rewatched videos, and leaves out ads', () => {
    const r = youtubeReport([json]);
    const all = r.summaries.all!;
    expect(all.watches).toBe(3);
    expect(all.ads).toBe(1);
    expect(all.removed).toBe(1);
    expect(all.topChannels).toEqual([{ name: 'Pets', count: 2 }]);
    expect(all.topVideos[0]).toMatchObject({ title: 'Cats', count: 2 });
    expect(r.years).toEqual([2026, 2025]);
  });

  it('reads the HTML export too', () => {
    const html = '<div class="content-cell mdl-cell mdl-cell--6-col mdl-typography--body-1">Watched <a href="https://www.youtube.com/watch?v=9">Rock &amp; Roll</a><br><a href="https://www.youtube.com/channel/x">Band</a><br>Dec 3, 2026, 9:05:12 PM IST<br></div>';
    const r = youtubeReport([f('watch-history.html', html)]);
    expect(r.summaries.all!.topVideos[0]).toMatchObject({ title: 'Rock & Roll', count: 1 });
    expect(r.summaries.all!.topChannels[0]!.name).toBe('Band');
    expect(r.years).toEqual([2026]);
  });
});

describe('instagram', () => {
  const followers = f('connections/followers_and_following/followers_1.json', JSON.stringify([
    { string_list_data: [{ href: 'https://www.instagram.com/ann', value: 'ann', timestamp: 1 }] },
    { string_list_data: [{ href: 'https://www.instagram.com/fan', value: 'fan', timestamp: 2 }] },
  ]));
  const following = f('connections/followers_and_following/following.json', JSON.stringify({
    relationships_following: [
      { title: 'ann', string_list_data: [{ href: 'https://www.instagram.com/_u/ann', timestamp: 3 }] },
      { title: 'bob', string_list_data: [{ href: 'https://www.instagram.com/_u/bob', timestamp: 1700000000 }] },
    ],
  }));

  it('lists who you follow that does not follow back, and the reverse', () => {
    const r = instagramReport([followers, following]);
    expect(r.notFollowingBack.map((u) => u.username)).toEqual(['bob']);
    expect(r.notFollowingBack[0]!.since).toBe(1700000000);
    expect(r.fans.map((u) => u.username)).toEqual(['fan']);
    expect(r.mutual).toBe(1);
  });

  it('reads the HTML export', () => {
    const fh = f('followers_1.html', '<a target="_blank" href="https://www.instagram.com/ann">ann</a>');
    const gh = f('following.html', '<a target="_blank" href="https://www.instagram.com/_u/ann">ann</a><a target="_blank" href="https://www.instagram.com/_u/zed">zed</a>');
    expect(instagramReport([fh, gh]).notFollowingBack.map((u) => u.username)).toEqual(['zed']);
  });

  it('needs both lists', () => {
    expect(() => instagramReport([followers])).toThrow(/following/);
  });

  it('takes the username from value, title or link', () => {
    expect(usernameOf({ string_list_data: [{ href: 'https://www.instagram.com/_u/x.y' }] })).toBe('x.y');
  });
});

