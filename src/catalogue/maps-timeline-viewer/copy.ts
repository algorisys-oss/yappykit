import type { ToolCopy } from '../types';

/** Google Maps Timeline Viewer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Google Maps Timeline Viewer: Stats and Map, No Upload | YappyKit",
  "seoDescription": "See your Google Maps Timeline: distance by car, foot and train, top places, days recorded and every path, from Timeline.json or Takeout. In your browser.",
  "heroTitle": "Google Maps Timeline viewer",
  "heroNote": "See where your Google location history has taken you: distance by every way you travelled, the places you spent time, and all your paths drawn as one picture. Read on this device; no map service sees it.",
  "content": {
    "howItWorks": [
      "Google Maps Timeline records where you go, but since 2024 it lives only on your phone, and the web view is gone. You can still export it. Drop the Timeline.json your phone exports, or a Google Takeout ZIP with Location History, and the page turns it into numbers and a picture.",
      "You see the distance you travelled, split by walking, driving, bus, train, flying and the rest, with the time spent on each. The places you spent most time are ranked, named when the export names them. The page counts the days recorded, finds your farthest point from home, and charts when you are usually on the move.",
      "Every path is drawn as a single picture, with no map under it. That is deliberate. Showing a map would mean asking a map server for tiles of every area you have been, which tells that server exactly where you have been. The paths alone are often a recognisable picture of your life anyway, and you can download it as an SVG.",
      "Choose a year or all time, and zoom to everywhere or the area around home. Everything is read in your browser, in a background worker. Nothing is uploaded."
    ],
    "steps": [
      "On your phone, open Google Maps, go to Settings, Location and privacy (or Personal content), and choose Export Timeline data.",
      "Save Timeline.json and move it to this device, or use a Takeout ZIP with Location History.",
      "Drop the file here.",
      "Pick a year and explore the numbers and the map."
    ],
    "tips": [
      "Older Takeout archives have Semantic Location History, with place names; newer exports name places only as Home and Work.",
      "Within 50 km of home zooms the map to daily life.",
      "The SVG download prints well as a poster.",
      "Your location history is sensitive: this page never sends it anywhere."
    ],
    "faqs": [
      {
        "q": "How do I view my Google Maps Timeline now that it is off the web?",
        "a": "Export it from Google Maps on your phone (Settings, then Location and privacy or Personal content, then Export Timeline data), then drop Timeline.json here. Older Takeout archives work too."
      },
      {
        "q": "Why is there no map under the paths?",
        "a": "A map would have to be downloaded from a map service, area by area, and those requests reveal every place in your history. Drawing the paths alone keeps your locations on your device."
      },
      {
        "q": "Why are my places called Place near and a number?",
        "a": "Newer exports only record coordinates and a place ID, plus labels for Home and Work. Looking up names would mean sending the coordinates to a server, so the page shows the rounded coordinates instead. Older Takeout files include names, and those are shown."
      },
      {
        "q": "Is my location history uploaded?",
        "a": "No. The file is read in your browser, in a background worker. Nothing is sent anywhere, and closing the tab clears it."
      }
    ]
  },
  "article": {
    "heading": "Your location history, kept on your device",
    "paragraphs": [
      "For more than a decade, Google Maps Timeline quietly recorded where people went, when Location History was turned on: the places visited, the routes between them, and how each trip was made. It was viewable on the web and downloadable through Google Takeout. In 2024 Google moved Timeline onto the phone itself. The web version closed, and the data now stays on the device unless you export it.",
      "That leaves several formats in the wild. Older Takeout archives contain a Semantic Location History folder with one file per month, listing place visits with names and addresses and activity segments with a travel mode and distance. They also contain Records.json, a raw list of every location fix, which can run to hundreds of megabytes. Newer exports from Android are a single Timeline.json with visits, activities and paths, and a profile marking home and work. The iPhone app exports a similar file in a slightly different layout. This page reads all of them, and if you give it overlapping files, it counts each trip once.",
      "From those it builds a summary for each year. Distances come from the export, so they match what Google measured. Travel modes are grouped into everyday names: Walking, Cycling, Driving, Bus, Train and metro, Flying and so on. Time at each place is added up across visits. Home is taken from the export when it says, or else is the place where you spent the most time, and the farthest point is measured from there.",
      "The map is the part most viewers get wrong for privacy. Showing a background map means fetching image tiles from a map provider for every area your history covers, and each request carries the location. This page draws only your paths and stops, using your own coordinates, on a blank background. A Records.json file has no trips, only points, so for it the page draws the points as a line and counts days, and says why the rest is missing.",
      "Location history is some of the most revealing data anyone has about you: where you live, work, worship and sleep. Here it is read in your browser, in a background worker, and never uploaded. Close the tab and it is gone."
    ]
  }
};

export default copy;
