import type { ToolCopy } from '../types';

/** HAR Sanitizer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'HAR Sanitizer: Remove Cookies and Tokens from a HAR | YappyKit',
  seoDescription:
    'Strip cookies, auth headers, tokens, passwords and JWTs from a HAR file before you send it to support. The file is cleaned on your device, never uploaded.',
  heroTitle: 'HAR Sanitizer',
  heroNote:
    'Drop a HAR file and download a copy with the cookies, auth headers, tokens and passwords taken out. The file is cleaned on your device and never uploaded.',
  content: {
    howItWorks: [
      'A HAR file is a recording of every request a browser tab made: the URLs, the headers, the cookies, the form posts and often the full responses. Support teams ask for one because it shows exactly what went wrong. It also holds everything needed to sign in as you, for as long as those sessions last.',
      'This page reads the HAR in a background worker on your device. It blanks the value of every cookie and of headers such as Authorization and X-API-Key. It looks through URLs, URL fragments, form posts and JSON bodies for fields with secret names, such as access_token, password, client_secret or code, and blanks those too. Then it scans every piece of text left in the file for JSON Web Tokens.',
      'Each value is replaced with the word REDACTED, so the file keeps its structure and still opens in any HAR viewer. A table lists what was removed by name and count, never by value. Nothing is sent anywhere: the worker hands the cleaned copy straight back to this page.',
    ],
    steps: [
      'In your browser, open DevTools, go to the Network tab, reproduce the problem and export the requests as a HAR file.',
      'Leave the four default choices ticked. Tick Every response body as well if the responses may hold personal data that support does not need.',
      'Add any values of your own to hide, such as your email address or an account ID, separated by commas.',
      'Choose or drop the HAR file, read the What was removed table, then download the sanitized copy and send that one.',
    ],
    tips: [
      'Record as little as you can. Clear the Network tab, then reproduce only the problem, so the HAR holds a few requests instead of a whole morning.',
      'Personal details inside responses, such as your name or address in a profile, are not secrets by their field name. List them under Also hide these values, or remove every response body.',
      'Sign out of the site after you export. That ends the sessions the file recorded, so even a copy you forgot to clean is worth much less.',
      'Values need at least 3 characters. A shorter one would match inside URLs, IDs and timestamps and break the file.',
    ],
    faqs: [
      {
        q: 'Is my HAR file uploaded to be cleaned?',
        a: 'No. The browser reads the file from your disk, and a worker on your own device parses and cleans it. The cleaned copy is handed back to this page for you to download. Nothing about the file is sent to a server.',
      },
      {
        q: 'Chrome already exports a sanitized HAR. Do I still need this?',
        a: 'Since version 130, Chrome leaves out the Cookie, Set-Cookie and Authorization headers by default. Tokens in URLs, API key headers with other names, form posts, JSON bodies and JWTs inside responses still go into the file. This page removes those as well, and it works on HARs from Firefox, Safari and older browsers too.',
      },
      {
        q: 'Will support still be able to use the file?',
        a: 'Usually, yes. URLs, status codes, timings, header names and the shape of each request all stay. Only the secret values become REDACTED. If support needs a response body to see an error, leave Every response body unticked.',
      },
      {
        q: 'How does it decide a field is secret?',
        a: 'By its name. It splits a name like X-Auth-Token or accessToken into words and looks for ones such as token, secret, password, session, key, auth, code and sig. Short words count only as whole words, so author and keyword are left alone.',
      },
      {
        q: 'Can it miss something?',
        a: 'Yes. A secret stored under an ordinary name, such as a field called data, is not recognised. Neither is personal information in a page or a response. Read the table, search the downloaded file for anything you know is private, and add it to Also hide these values if it is still there.',
      },
    ],
  },
  article: {
    heading: 'What a HAR file gives away, and what this page takes out',
    paragraphs: [
      'In October 2023, attackers broke into a support system at Okta and took HAR files that customers had uploaded to explain their problems. Some of those files still held live session tokens, and the attackers used them to sign in to customer accounts without a password. Nobody had done anything unusual. A HAR is meant to be a full recording, and a full recording of a signed-in browser includes the proof that you are signed in.',
      'Here is what a single request can look like inside a HAR. The URL is https://api.example.com/search?q=shoes&access_token=abc123, the headers include Authorization: Bearer abc123 and Cookie: sid=s1; theme=dark, and the form body is user=jane&password=hunter2. Anyone holding that file can replay the token and the cookie, and now knows a password as well.',
      'Run that file through this page with the default choices and the same request comes out as https://api.example.com/search?q=shoes&access_token=REDACTED. Authorization and Cookie become REDACTED, both entries in the cookie list keep their names but lose their values, and the body becomes user=jane&password=REDACTED. The search term shoes and the user name jane are untouched, because neither is a secret. Every cookie is blanked, even a harmless one like theme, because a cookie name rarely says what it guards. The table then lists authorization, cookie, sid, theme, access_token and password with a count for each.',
      'The same rules reach the places people forget. A redirect to https://app.example.com/callback?code=... carries an OAuth code in the Location header and in redirectURL, and both are cleaned. A sign-in that returns #id_token=... in the URL fragment is cleaned too. Inside a JSON response such as {"user":{"name":"Jane","apiKey":"k1"}}, only apiKey changes. Last, every remaining string in the file is checked for the eyJ... shape of a JSON Web Token, which catches tokens tucked into HTML, log lines and custom headers.',
      'The honest limits come from matching by name. A secret kept under a bland name, such as a field called value or data, stays in. So does personal information that is not secret by name, like your address in a profile response. For those, type the values into Also hide these values, which replaces them anywhere in the file, or tick Every response body to drop all responses while keeping their sizes and types. Very large recordings also need memory: the whole file is read at once, so a HAR of several hundred megabytes may be too much for a phone. Before you send the file, search it for your email address and anything else you know is private. It takes ten seconds and is the only check that knows what your private data looks like.',
    ],
  },
};

export default copy;
