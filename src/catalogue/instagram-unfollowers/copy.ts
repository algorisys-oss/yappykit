import type { ToolCopy } from '../types';

/** Instagram Unfollowers Checker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Instagram Unfollowers: Who Doesn't Follow Back | YappyKit",
  "seoDescription": "See who doesn't follow you back on Instagram from your own data export. No login, no password, no app access: the files are read in your browser.",
  "heroTitle": "Who doesn't follow you back on Instagram",
  "heroNote": "Find the accounts you follow that don't follow you back, and the ones that follow you that you don't, from your own Instagram data. No login, no password and no third-party access.",
  "content": {
    "howItWorks": [
      "Most unfollower apps ask for your Instagram password or a login, which hands a stranger access to your account and can get it flagged. This page needs neither. Instagram lets you download your followers and following lists yourself, and the page compares them in your browser.",
      "Drop the ZIP from Instagram, or the followers_1 and following files from it, in JSON or HTML. You see how many followers and followings you have, who does not follow you back, newest follows first, and who follows you that you do not follow.",
      "Search the list by name, open any profile, copy the names, or download the list as a CSV. Each person links to their profile on Instagram so you can decide yourself.",
      "The lists are as of the day you requested the export. Nothing is uploaded and nothing is sent to Instagram."
    ],
    "steps": [
      "In Instagram, go to Accounts Centre, Your information and permissions, Download your information.",
      "Choose Some of your information, then Followers and following, and download to your device in JSON format, all time.",
      "When it is ready, download the ZIP.",
      "Drop the ZIP here."
    ],
    "tips": [
      "JSON downloads are faster to prepare than HTML, and both work.",
      "Request only Followers and following to get the file within minutes.",
      "Request a new export whenever you want an up-to-date list.",
      "Never give your password to an unfollower app."
    ],
    "faqs": [
      {
        "q": "How do I see who doesn't follow me back on Instagram without an app?",
        "a": "Download your followers and following from Instagram (Accounts Centre, Download your information), then drop the ZIP here. The page compares the two lists in your browser."
      },
      {
        "q": "Do I need to log in or give my password?",
        "a": "No. The page never connects to Instagram. It only reads the files you download from Instagram yourself."
      },
      {
        "q": "Why is someone who unfollowed me today not in the list?",
        "a": "The export is a snapshot from when you requested it. Request a new download to see changes since then."
      },
      {
        "q": "Is it safe?",
        "a": "Yes. Nothing is uploaded, no account is connected, and your password is never asked for. Closing the tab removes the lists."
      }
    ]
  },
  "article": {
    "heading": "Checking unfollowers without handing over your account",
    "paragraphs": [
      "Wanting to know who does not follow you back is common, and a whole industry of apps exists to answer it. Most of them need you to log in with your Instagram username and password, or to connect your account. That gives a third party access to everything you can do on Instagram, and Instagram treats such logins as suspicious activity, which can lead to warnings, locked features or a disabled account.",
      "There is a safer way. Instagram, through Meta's Accounts Centre, lets you download your own information, including the full list of accounts that follow you and the accounts you follow. Comparing those two lists answers the question exactly, and it can be done entirely on your own device.",
      "To get the files, open Accounts Centre, choose Your information and permissions, then Download your information. Pick Some of your information, select Followers and following, and choose to download to your device. JSON or HTML both work; JSON is usually ready sooner. A request for only these lists typically takes minutes rather than days.",
      "Inside the ZIP, the folder connections, followers_and_following holds followers_1.json, more pages such as followers_2.json if you have many followers, and following.json. Instagram has changed the layout of these files over time, with usernames moving from one field to another, so the page reads every place a username has appeared. Names are compared without regard to capital letters.",
      "The result is a snapshot. It reflects your lists on the day you requested the export, and a new request gives a newer picture. The page shows who you follow that does not follow back, newest follows first, and who follows you that you do not follow, with links to each profile. Nothing is uploaded and no login is involved at any point. Whether to unfollow anyone is up to you; the page only shows the lists."
    ]
  }
};

export default copy;
