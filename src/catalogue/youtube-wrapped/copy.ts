import type { ToolCopy } from '../types';

/** YouTube Watch Stats: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "YouTube Watch Stats: Top Channels from Google Takeout | YappyKit",
  "seoDescription": "See your most-watched YouTube channels, rewatched videos and viewing hours by year, from your Google Takeout watch history. Read in your browser.",
  "heroTitle": "YouTube watch stats",
  "heroNote": "Your most-watched channels, most rewatched videos and favourite viewing times, for any year, from the watch history Google Takeout gives you. Nothing is uploaded and no account is connected.",
  "content": {
    "howItWorks": [
      "YouTube keeps a history of every video you watch while signed in. Google Takeout lets you download it as watch-history.json or watch-history.html. Drop either here, or the whole Takeout ZIP, and the page ranks your channels and videos.",
      "Channels are ranked by how many of their videos you watched, and videos by how many times you watched them. The export records each watch but not how long you watched, so the stats count plays rather than hours.",
      "Ads appear in the history as watches marked From Google Ads; they are left out and counted separately. Videos that have since been deleted keep only their link and are counted as removed.",
      "Choose a year or All time. Everything is read in your browser, in a background worker; nothing is uploaded."
    ],
    "steps": [
      "Go to Google Takeout and select only YouTube and YouTube Music.",
      "Under the YouTube options, keep history, and choose JSON as the history format if offered.",
      "Download the ZIP when it is ready.",
      "Drop the ZIP or watch-history file here and pick a year."
    ],
    "tips": [
      "JSON is the most reliable format; the HTML export works too.",
      "Deselect videos and uploads in Takeout to keep the download small.",
      "The hour chart uses your device's time zone.",
      "Watches from before you turned history on are not in the export."
    ],
    "faqs": [
      {
        "q": "How do I see my YouTube watch stats?",
        "a": "Download your YouTube history from Google Takeout, then drop the file or the ZIP here. The page shows your top channels, most rewatched videos and viewing times."
      },
      {
        "q": "Does it show how many hours I watched?",
        "a": "No. YouTube's export records each time you started a video, not how long you watched it, so the stats count videos rather than time."
      },
      {
        "q": "Why is the title of some videos a link?",
        "a": "Those videos have been deleted or made private since you watched them. The export keeps only their link, and the page counts them as removed."
      },
      {
        "q": "Do I have to log in?",
        "a": "No. The page never connects to your Google account. It reads only the file you give it, in your browser."
      }
    ]
  },
  "article": {
    "heading": "Reading your own YouTube history",
    "paragraphs": [
      "YouTube has a detailed record of what you watch: every video started while signed in, with the time and the channel. It uses that record for recommendations. Google Takeout, Google's data download service, lets you export your copy, and with a little processing it answers questions YouTube itself does not, such as which channels you really watch most.",
      "In Takeout, deselect everything except YouTube and YouTube Music, then open its options. Keep history and deselect videos, which can otherwise make the download huge. Under the formats option, choose JSON for history if it is offered; the default is HTML, which this page also reads, but JSON is cleaner. The file you need is watch-history inside the history folder.",
      "Each entry records a watch: the title, the video's link, the channel and the time. It does not record how long you watched, so a video you closed after five seconds counts the same as a two-hour documentary. That is why the stats here are counts of watches rather than hours, and why a channel of short videos can top the list.",
      "Two kinds of entries need special handling. Ads you watched are logged as watches with the detail From Google Ads; the page leaves them out of the rankings and shows how many there were. Videos that were later deleted or made private lose their title, which becomes the link itself; they are counted as removed rather than listed.",
      "The HTML export writes dates in a format that depends on your language settings, so a few dates may not be readable; those watches count in the all-time totals but not in any year. Everything happens in your browser, so your history is never uploaded and no account is connected. Request a new Takeout whenever you want an up-to-date picture; nothing from the last visit is kept."
    ]
  }
};

export default copy;
