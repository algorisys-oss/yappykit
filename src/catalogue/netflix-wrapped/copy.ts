import type { ToolCopy } from '../types';

/** Netflix Viewing Stats: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Netflix Viewing Stats: Hours, Top Shows by Profile | YappyKit",
  "seoDescription": "See how many hours you watched on Netflix, your top shows, devices and viewing times, by profile and year, from your Netflix data export. In your browser.",
  "heroTitle": "Netflix viewing stats",
  "heroNote": "Find out how much Netflix you really watch: hours, top shows and films, devices and favourite times, for each profile and year, from your own viewing data. Nothing is uploaded.",
  "content": {
    "howItWorks": [
      "Netflix records every play on your account: who watched, when, for how long, on which device. You can download that record as part of your personal information, and the file that matters is ViewingActivity.csv. Drop it here, or the whole ZIP, and the page totals it up.",
      "Episodes are grouped under their show, so Stranger Things counts as one show however many episodes you watched. Films with a colon in their name stay whole. Trailers and previews that play by themselves while you browse are left out.",
      "Choose a profile, or Everyone, and a year, or All time. You see the total time watched, the most-watched shows and films, the hours and days you watch most, and the devices you use.",
      "The quick list from the Viewing activity page has titles and dates but no watch times, so it cannot give hours; the page will tell you if that is the file you dropped. Everything is read in your browser; nothing is uploaded."
    ],
    "steps": [
      "On Netflix, open Account and choose Download your personal information.",
      "When the email arrives, download the ZIP.",
      "Drop the ZIP here, or ViewingActivity.csv from its CONTENT_INTERACTION folder.",
      "Pick a profile and a year."
    ],
    "tips": [
      "Compare profiles to settle who really watches the most.",
      "The hour chart uses your device's time zone.",
      "A rewatch counts again, so comfort shows rise to the top.",
      "Nothing is stored: reload the page and the stats are gone."
    ],
    "faqs": [
      {
        "q": "How do I see how many hours I have watched on Netflix?",
        "a": "Request your personal information from Netflix under Account, then drop the ZIP or ViewingActivity.csv here. The page adds up the duration of every play."
      },
      {
        "q": "Why can't I use the file from the Viewing activity page?",
        "a": "That quick download, NetflixViewingHistory.csv, only lists titles and dates. It has no watch times, so hours cannot be worked out from it. ViewingActivity.csv from the full data request has them."
      },
      {
        "q": "Are trailers counted?",
        "a": "No. Rows Netflix marks as trailers, previews or other supplemental videos are left out, because they play by themselves while browsing."
      },
      {
        "q": "Is my Netflix data uploaded?",
        "a": "No. The file is read in your browser and nothing is sent anywhere."
      }
    ]
  },
  "article": {
    "heading": "What Netflix knows about your viewing",
    "paragraphs": [
      "Netflix keeps a detailed log of every play on an account. For each one it records the profile, the start time, how long it ran, the title, the device and the country. That log drives recommendations and the Continue Watching row, and under privacy law you can download your copy of it.",
      "The download is requested from the Account page under Download your personal information. Netflix verifies the request by email and prepares a ZIP, which can take some days. Inside, the CONTENT_INTERACTION folder holds ViewingActivity.csv, the file this page reads. The separate Download all link on the Viewing activity page gives a much simpler list with only titles and dates, which is not enough for time watched.",
      "Turning the log into stats needs a little care. Netflix plays trailers and previews automatically while you browse, and those rows would inflate the count, so any row marked as a supplemental video is skipped. Episode titles follow a pattern of show, season and episode, such as \"The Crown: Season 2: Misadventure\", so the show is taken from the part before the season. Films keep their full title, even when it contains a colon.",
      "Durations in the file are how long each play ran, not the length of the episode, so a show you dozed through still counts, and a film you abandoned counts only for the minutes you saw. Start times are in UTC; the charts convert them to your device's time zone so evening viewing appears in the evening.",
      "Shared accounts are where profiles matter. Each row names its profile, so you can see one person's year or the whole household's. The file is read in your browser, and nothing is uploaded or stored. Close the tab and the numbers are gone; drop the file again whenever you want to look, or request a fresh export at the end of the year to compare."
    ]
  }
};

export default copy;
