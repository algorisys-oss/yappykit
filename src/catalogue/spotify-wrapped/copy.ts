import type { ToolCopy } from '../types';

/** Spotify Wrapped (Any Time): the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Spotify Wrapped Any Time: Stats from Your Data Export | YappyKit",
  "seoDescription": "See your top Spotify artists, songs and listening hours for any year, from your Spotify data export. No login, no app access: read in your browser.",
  "heroTitle": "Spotify Wrapped, any time",
  "heroNote": "Your top artists, songs, podcasts and listening hours for any year or all time, from the data Spotify gives you. No login and no app connection: the files are read in your browser.",
  "content": {
    "howItWorks": [
      "Spotify Wrapped arrives once a year and covers only part of it. Your own data export has every stream, with the time and how long you listened. Drop the ZIP Spotify emails you, or the StreamingHistory files inside it, and the page builds your own Wrapped for any year in the file, or all of it.",
      "Artists and songs are ranked by time listened, which is closer to what you actually spent your ears on than a count of plays. Plays are counted from 30 seconds, the same threshold Spotify uses for royalties. Podcasts are kept separate.",
      "Both kinds of export work: Account data, which covers about the last year, and Extended streaming history, which goes back to when you joined. If you drop both, streams that appear in each are counted once.",
      "Everything is read in your browser, in a background worker. There is no login, no connection to your Spotify account and no upload."
    ],
    "steps": [
      "On Spotify, request your data under Account, Privacy settings, Download your data.",
      "When the email arrives, download the ZIP.",
      "Drop the ZIP here, or the StreamingHistory files from it.",
      "Choose a year, or All time, and read your stats."
    ],
    "tips": [
      "Ask for Extended streaming history to see every year since you joined.",
      "The hour chart is in your device's time zone, so it shows your real evenings.",
      "Compare years to see how your taste changed.",
      "Nothing is stored: reload the page and the stats are gone."
    ],
    "faqs": [
      {
        "q": "How do I see my Spotify Wrapped any time?",
        "a": "Request your data from Spotify (Account, Privacy settings, Download your data), then drop the ZIP here. The page shows your top artists, songs and hours for any year in the export."
      },
      {
        "q": "Which Spotify export do I need?",
        "a": "Account data works and covers about the last year. Extended streaming history covers your whole account and can take up to 30 days to arrive. Either works here, or both together."
      },
      {
        "q": "Do I need to log in to Spotify?",
        "a": "No. The page never connects to Spotify. It only reads the files you give it, in your browser."
      },
      {
        "q": "Why are the numbers different from Spotify Wrapped?",
        "a": "Spotify Wrapped uses its own rules and stops counting in autumn. This page counts every stream in your export and ranks by time listened, so the order can differ, especially near the top."
      }
    ]
  },
  "article": {
    "heading": "Your listening history, on your own terms",
    "paragraphs": [
      "Every year Spotify turns your listening into Wrapped: top artists, top songs, minutes listened. It is fun, but it covers only part of the year, it uses rules you cannot see, and you get it when Spotify decides. The raw data behind it belongs to you, and under privacy law Spotify has to give it to you on request.",
      "There are two exports. Account data, which arrives within days, includes streaming history for roughly the past year as files named StreamingHistory_music_0.json and so on, each listing the time a track ended, the artist, the track and how many milliseconds you listened. Extended streaming history takes longer to prepare and goes back to the creation of your account, with files named Streaming_History_Audio followed by years. It records more detail, including podcasts and why each play started and ended.",
      "This page reads either kind, or both together. Each stream becomes one listening event; if the same stream appears in both exports, it is counted once. Artists and songs are ranked by total time listened, because a song you skip after ten seconds every day is not really a favourite. Plays are counted only from 30 seconds, the point at which Spotify itself counts a stream.",
      "Times in the export are in UTC. The hour and weekday charts convert them to your device's time zone, so a late-night habit shows at night rather than in the morning. If you travelled a lot, those hours will be approximate, since the export does not record where you were.",
      "Because the files are read in your browser, nothing is uploaded and no account is connected. Many Wrapped-style sites ask you to log in with Spotify, which gives them ongoing access to your account. Here, you choose the files, the stats appear, and closing the tab removes them."
    ]
  }
};

export default copy;
