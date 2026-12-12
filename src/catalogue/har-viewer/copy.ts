import type { ToolCopy } from '../types';

/** HAR Viewer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'HAR Viewer: Open a HAR File Online, No Upload | YappyKit',
  seoDescription:
    'Open a HAR file and see what failed, what was slow and what was big, with a waterfall, headers, timings and bodies. Read on your device, never uploaded.',
  heroTitle: 'HAR file viewer',
  heroNote:
    'Open a HAR file to see every request it recorded, with a waterfall, and the headers, timings and body of each one. The file is read on your device and never uploaded.',
  content: {
    howItWorks: [
      'A HAR file is what a browser saves when you choose “Save all as HAR” on the Network tab. It records every request the page made: the address, the headers sent and received, the status, how long each step took and, often, the response bodies. Support teams ask for one when a site misbehaves, because it shows exactly what happened.',
      'This page reads the file in the background and lists every request with its status, size and time, plus a bar showing when it started and how long it ran. The summary line says how many requests failed, and one click shows only those. Sort by slowest or largest to find what held the page up.',
      'Choose a request to see where its time went (queued, DNS, connecting, TLS, waiting for the server, downloading), its query string, both sets of headers and both bodies. JSON bodies are laid out for reading. Bodies longer than 64 KB are cut on screen; the file itself is not changed.',
      'If the file holds cookies or credential headers, the page counts them and links to the HAR Sanitizer, because a HAR with a live session cookie lets anyone who has it act as you.',
    ],
    steps: [
      'Open DevTools on the page with the problem (F12, or Cmd+Option+I on a Mac) and go to the Network tab.',
      'Reload the page and repeat what goes wrong, then choose “Save all as HAR” (Chrome, Edge) or “Save All As HAR” from the gear menu (Firefox).',
      'Open the file here, or drop it on the page.',
      'Use “Only failed”, the type filters and “Slowest first” to find the requests that matter, and choose one to see its details.',
    ],
    tips: [
      'Type a status code like 404 or 500 into the filter to see only those requests.',
      'A status of “failed” means there was no response at all: the request was blocked by an extension, cancelled, or the network dropped.',
      'A long “Waiting for the server” bar is the server being slow. A long “Downloading” bar is a big response or a slow connection.',
      'Before you send a HAR to anyone, run it through the HAR Sanitizer. It removes cookies, tokens and passwords and keeps everything else.',
    ],
    faqs: [
      {
        q: 'How do I open a HAR file?',
        a: 'Choose the file on this page, or drop it here. It is read inside your browser and shown as a list of requests. You can also open a HAR by importing it into the Network tab of Chrome or Firefox DevTools, but this page needs no DevTools and adds a summary of failures and the slowest requests.',
      },
      {
        q: 'Is my HAR file uploaded?',
        a: 'No. It is read by a background worker inside this tab, and nothing is sent anywhere. That matters for a HAR, which usually holds your cookies and sometimes your passwords.',
      },
      {
        q: 'Why are some response bodies missing?',
        a: 'Browsers do not always save them. Chrome leaves out bodies for some requests, and a HAR exported “without content” has none. Images and fonts are binary, so they are described rather than shown.',
      },
      {
        q: 'How big a HAR can it open?',
        a: 'Files of tens of MB open in seconds. A recording of several hundred MB depends on your device’s memory; if the tab cannot hold it, the page says so. Recording a shorter session gives a smaller file.',
      },
      {
        q: 'Can I edit or clean the file here?',
        a: 'This page only reads. To remove cookies, tokens and passwords before sharing, use the HAR Sanitizer, which gives you a cleaned copy.',
      },
    ],
  },
  article: {
    heading: 'Reading a HAR file: what failed, what was slow, what was big',
    paragraphs: [
      'A HAR, short for HTTP Archive, is a JSON file with one entry per request. Each entry has the request (method, address, headers, query, body), the response (status, headers, body), the time it started and a breakdown of how long each stage took. A busy page makes a few hundred requests, so the raw file is far too long to read as text. It needs to be turned back into a table.',
      'Start with failures. A 4xx status means the server refused the request: 404 is a missing file, 401 and 403 are a login or permission problem. A 5xx status means the server itself broke. A request with no status at all never got an answer, which usually means an ad blocker, a cancelled navigation or a dropped connection. The summary line counts all of these, and one click filters to them.',
      'Then look at time. Sort by slowest first and choose the top request. The breakdown shows where its time went. Most of it in “Waiting for the server” points at the back end. Most of it in “Connecting” or “TLS” points at a new connection to a slow or distant host. Most of it in “Downloading” means the response was large for the connection. The waterfall shows whether slow requests ran one after another, which is often the real problem.',
      'Then size. Sort by largest first. The size column shows bytes on the wire when the browser recorded them, which is what a slow connection pays for. A large image or a JavaScript bundle of several MB at the top of that list is usually the easiest win.',
      'Last, care. A HAR records the cookies and authorisation headers your browser sent, and those are often enough to log in as you until the session expires. This page counts them when it opens the file. If you need to send the file to a support team, run it through the HAR Sanitizer first: it keeps the requests and timings and replaces the secrets with REDACTED.',
    ],
  },
};

export default copy;
