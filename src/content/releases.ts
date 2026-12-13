/**
 * What changed, per release.
 *
 * ENGLISH ONLY, for the same reason as ../content/articles: these are precise
 * technical statements, and a machine-translated approximation of a precise
 * statement is just a wrong statement. The panel that shows them is labelled in
 * the visitor's language; the entries themselves are not translated.
 *
 * Newest first. A release records what shipped, not the commit it shipped as:
 * the commit is stamped into the build (../version) and is therefore always the
 * one actually running, which a hand-written field would not be.
 *
 * Versioning began at 0.1.0. Everything before it shipped untagged, and the
 * history for that period is the git log rather than this file.
 */
export interface Release {
  version: string;
  /** ISO date the release was published to the mirror. */
  date: string;
  added?: string[];
  fixed?: string[];
}

export const RELEASES: Release[] = [
  {
    version: '0.47.0',
    date: '2026-12-13',
    added: [
      'Google Maps Timeline Viewer: distance by every way you travelled, the places you spent time, days recorded and farthest from home, for any year, from Timeline.json on your phone or a Takeout archive.',
      'Your paths are drawn as one picture with no map underneath, so no map server learns where you have been. Download it as an SVG.',
    ],
  },
  {
    version: '0.46.0',
    date: '2026-12-13',
    added: [
      'Thumb Impression Resizer: your thumb impression at 240 × 240 pixels and 20 to 50 KB for IBPS, SBI and RBI forms, or inside NEET\'s limits, with the paper made white.',
      'Its clean-up keeps the print\'s tones, so a heavily inked thumb stays solid instead of turning into a ring.',
    ],
  },
  {
    version: '0.45.0',
    date: '2026-12-13',
    added: [
      'Live Photo to Video: the clip behind an iPhone Live Photo as an MP4 that plays anywhere, played once, looped or bounced.',
      'Live Photo to GIF: a looping GIF from a Live Photo, forward or bounced, sized for chats or the web.',
      'Motion Photo to Video: pull the video out of a Pixel or Samsung Motion Photo at original quality, several photos at once.',
    ],
  },
  {
    version: '0.44.0',
    date: '2026-12-13',
    added: [
      'Spotify Wrapped (Any Time): your top artists, songs, podcasts and listening hours for any year, from the data Spotify gives you.',
      'Netflix Viewing Stats: hours watched, top shows, devices and viewing times, by profile and year.',
      'YouTube Watch Stats: your most-watched channels and most rewatched videos, from your Google Takeout history.',
      'Instagram Unfollowers Checker: who does not follow you back, from your own Instagram data. No login and no password.',
      'All four read the export ZIP directly on your device; nothing is uploaded and no account is connected.',
    ],
  },
  {
    version: '0.43.0',
    date: '2026-12-13',
    added: [
      'Ringtone Maker: cut the best part of a song into a ringtone with a gentle fade, as an M4R for iPhone (up to the 40 seconds iOS accepts) or an MP3 for Android.',
      'MP3 to M4R: turn any audio file into an iPhone ringtone file.',
      'Audio to Video: an audio file and a cover picture as an MP4 for YouTube, Instagram, Reels, Shorts or TikTok.',
      'Movie Barcode Generator: a whole video squeezed into one striped image, as a wallpaper, banner or poster.',
      'Video to ASCII Art: play a video as moving ASCII art, record it, or copy a frame as text.',
    ],
  },
  {
    version: '0.42.0',
    date: '2026-12-13',
    added: [
      'Image Dithering: turn a photo into dots in black and white, four greys, handheld green, early PC colours or eight pure colours, with Floyd-Steinberg, Atkinson or ordered dithering.',
      'Pixel Sorting: glitch art that sorts a photo\'s pixels into streaks by brightness or hue, inside a brightness range you choose.',
      'Fisheye Filter: bulge the middle of a photo like a fisheye lens, or pinch it inwards.',
      'Add Date Stamp to Photo: the glowing orange date of a film camera, taken from the date the photo was taken.',
      'Average Color Finder: an image\'s average colour as hex, RGB and HSL, the colours it is mostly made of, and a CSS loading placeholder.',
      'The Image Effects gallery gains dither, pixel sort and fisheye looks.',
    ],
  },
  {
    version: '0.41.0',
    date: '2026-12-13',
    added: [
      'Seven CSS generators, each with a live preview: Cubic Bezier (drag the handles and watch the easing beside linear), Clip Path (start from a shape and drag its corners), Triangle (eight directions, with borders or clip-path), Loader, Toggle Switch, Checkbox and Glitch Text. The switch and checkbox stay real checkboxes, so keyboards, forms and screen readers keep working, and the animated ones calm down for reduced motion.',
      'Color Shades Generator: one colour becomes an evenly spaced 50 to 950 scale with tones and the text colour that reads on each swatch, exported as CSS variables, Tailwind or JSON.',
      'Color Mixer: blend two to five colours in chosen amounts, as the eye sees it (OKLab) or as a plain RGB average, with the hex and the matching CSS color-mix().',
    ],
  },
  {
    version: '0.40.0',
    date: '2026-12-13',
    added: [
      'Three reading and typing tools. Bold-start reading converter: the first part of each word in bold, copied with the bold kept for email and documents, or as HTML or Markdown. Speed Reader: one word at a time on its focus letter, from 200 to 700 words a minute. Typing Test: words per minute and accuracy over 15 seconds to 2 minutes, with mistakes marked as you type.',
      'Bcrypt Generator & Checker: hash a password at the cost you choose, with the time it took on your device, or check a password against a hash. It warns when a password is past the 72 bytes bcrypt reads.',
      'JavaScript Minifier (Terser) and JavaScript Formatter (Prettier, JSX included). Both run in the background, show the line and column of a syntax error, and never upload your code. Sorting Algorithm Visualizer: watch six sorting algorithms put the same bars in order, with counts of comparisons and moves.',
    ],
  },
  {
    version: '0.39.0',
    date: '2026-12-13',
    added: [
      'Seven device tests. Gamepad Tester: press every button and see which ones work, with trigger travel, both sticks and a vibration check. Stick Drift Test: let go of the sticks and get a verdict for each one against the deadzones games use.',
      'Refresh Rate Test names your display’s rate (60, 120, 144 Hz or more) from the frames your browser draws, with frame time, jitter and late frames. Dead Pixel Test fills the screen with one colour at a time to show dead and stuck pixels and backlight bleed. Nothing flashes.',
      'Speaker Test checks left and right channels, plays a sweep from 20 Hz to 20 kHz and compares speakers in and out of phase. Reaction Time Test gives your median over five rounds, timed from the frame the green is drawn. Click Speed Test counts clicks per second and warns when two clicks come too close together for a finger, a sign of a mouse that double-clicks.',
    ],
  },
  {
    version: '0.38.0',
    date: '2026-12-13',
    added: [
      'HAR Viewer: open a HAR file from your browser’s Network tab and see what failed, what was slow and what was big, with a waterfall and each request’s headers, timings and body. If the file holds cookies or credentials, it tells you and points to the HAR Sanitizer before you share it. The file is read on your device.',
    ],
    fixed: ['Bulk QR Code Generator: a ZIP made from a pasted list is now called qr-codes.zip rather than qr-codes-qr.zip.'],
  },
  {
    version: '0.37.0',
    date: '2026-12-12',
    added: [
      'JPG to PDF Under 100 KB: turn photos or scans into one PDF that fits a form’s limit (50, 100, 200 or 500 KB). It finds the sharpest PDF that fits, and if the limit is out of reach it tells you the smallest readable size instead.',
      'Signature Resizer: make the signature file an exam form asks for, such as 140 × 60 pixels between 10 and 20 KB for bank exams, with presets for SSC, UPSC and NEET or your own numbers. The paper is made white and cropped to the ink. If a clean signature is smaller than the form’s minimum, blank data is added inside the file to reach it, and the page tells you; the picture itself is unchanged.',
      'Bulk QR Code Generator: paste a list or open a CSV and get one QR code per row in a single ZIP, as PNG or SVG, named after a column you choose. A row too long for a QR code is listed by line, and the rest are still made.',
    ],
  },
  {
    version: '0.36.0',
    date: '2026-12-12',
    added: [
      'Unlock PDF: take the lock off a PDF. A file that only blocks printing, copying or editing is unlocked with no password at all, because it already opens for anyone. A file that needs a password just to open asks for that password. It never claims to recover or break a password you do not have, and nothing is uploaded. /remove-pdf-password opens it.',
    ],
  },
  {
    version: '0.35.2',
    date: '2026-12-12',
    added: [
      'Algorisys Technologies now sponsors YappyKit. Its card is a plain link with a self-hosted logo: no ad network and no tracking script, and your files still never leave your device.',
    ],
  },
  {
    version: '0.35.1',
    date: '2026-12-12',
    added: [
      'More addresses lead to the tool you were looking for: /unlock-pdf and /remove-pdf-password open PDF Password, which takes the password off a PDF you can already open.',
    ],
  },
  {
    version: '0.35.0',
    date: '2026-12-08',
    added: [
      'Dark Mode for Any Website: pick Dim, Dark or Night and drag a button to your bookmarks bar. Click it on any website to turn the page dark, and again to turn it back. Photos and videos keep their own colours, though very strong colours come back a little muted. There is nothing to install, it sends nothing anywhere, and phones get the steps to save it as a bookmark by hand.',
    ],
  },
  {
    version: '0.34.0',
    date: '2026-12-08',
    added: [
      'HAR Sanitizer: before you send a browser network recording (a HAR file) to support, take out the cookies, auth and API key headers, tokens and passwords in URLs, form posts and JSON, and any JWT in the file. You can add values of your own to hide, or drop every response body. A table lists what was removed by name, never by value.',
      'Compress PDF to 50 KB, 100 KB, 200 KB and 500 KB: one page per common upload limit, each opening on that limit with its own worked example. The PDF compressor also gains an Under 50 KB limit, in all 12 languages.',
    ],
  },
  {
    version: '0.33.0',
    date: '2026-12-05',
    added: [
      'Restrict PDF Permissions: anyone can still open the PDF, but their reader is asked to block printing, copying, editing or comments. The saved file is read back to show exactly what it blocks, and the page says plainly that these limits are a request readers follow, not protection.',
      'Word to PDF: a .docx becomes a PDF with selectable text, keeping headings, bold and italic, links, lists, tables and pictures. The page names what does not carry over, such as Word\'s fonts, headers and footers, and footnotes.',
    ],
    fixed: [
      'Password-protect a PDF opened from a link on another page said the browser could not run it until the page was reloaded, and video compression quietly ran on one thread. Both now load properly however you arrive.',
      'Stepping one frame at a time in Save a Frame now lands inside the frame rather than on its edge, so Safari and the saved file\'s name agree on which frame it is.',
      'In the Mermaid editor, opening a shared link or an example right after typing could make one Undo take your draft with it. Undo now brings the draft back.',
    ],
  },
  {
    version: '0.32.1',
    date: '2026-12-05',
    fixed: ['The sitemap now carries each page\'s last-change date on the live site too. The build fetches the history it needs before dating the pages.'],
  },
  {
    version: '0.32.0',
    date: '2026-12-05',
    added: [
      'Social images at each platform\'s exact size: an Open Graph image maker, Instagram post and story, LinkedIn banner and post, X header and post, YouTube banner and thumbnail, a maker with every size, a resizer that fits one photo to several sizes at once, and a profile picture maker. Safe areas show on the preview and stay out of the saved picture.',
      'Mockups and text: put a screenshot in a browser window, a macOS or Windows window frame, a laptop or a phone; add text or a caption to a picture; and turn a code snippet into a picture.',
      'Batch image tools: resize, crop to a ratio, rotate and flip, convert and remove metadata for many pictures in one pass, and a contact sheet of many pictures as an image or an A4 PDF.',
      'Remove a solid or white background, a green or blue screen, and lift a signature off paper as a transparent PNG. These remove a colour; no AI model is used.',
      'Extract the images from a PDF: JPEGs come out exactly as stored, other pictures as lossless PNG.',
      'Icon and design generators: a favicon pack (ICO, PNGs, web manifest and the tags to paste), a letter or emoji favicon, app icons for iOS, Android and web apps, placeholder images, noise textures as PNG or CSS, and sprite sheets with their CSS or JSON map.',
      'SVG and font tools: view, inspect, optimize (with a pixel check that the picture did not change) and convert SVG to PNG, preview a font file, and try heading and body font pairs from the fonts on your device. An SVG is only ever shown as a picture, so scripts inside it never run.',
    ],
    fixed: [
      'Every page title and description, in all 12 languages, now fits in what a search results page shows instead of ending in an ellipsis.',
      'The sitemap dates each page by its last real change instead of the day of the build.',
      'A category holding a single tool no longer says "all 1 of them".',
    ],
  },
  {
    version: '0.31.1',
    date: '2026-12-05',
    added: [
      'The header now says who the tools are for: students, teachers, small businesses, tech and non-tech people, and everyone.',
      'The home page tells search and answer engines who publishes YappyKit, so a tool they cite is tied to the site.',
    ],
  },
  {
    version: '0.31.0',
    date: '2026-12-05',
    added: [
      'Audio tools that run in the page: convert to MP3, M4A, WAV or Opus, trim, change volume, normalize to a standard loudness (podcast, streaming, broadcast), fade in and out, reverse, stereo to mono and back, change speed, change tempo keeping the pitch, shift pitch keeping the length, remove silence, and join several files, including a video\'s soundtrack.',
      'See inside an audio file: an inspector for length, sample rate, peak and average level, clipping and silent stretches, a zoomable waveform, and a spectrogram, both saved as PNG.',
      'Sound generators that play live and save a WAV: tone, frequency sweep, telephone keypad (DTMF) tones, binaural beats, white, pink and brown noise, and a metronome scheduled on the audio clock.',
      'Video tools: video details, convert between MP4 and WebM (copied without loss where the format allows), rotate or flip, resize to 1080p, 720p or 480p, crop by dragging on a frame, and a contact sheet of frames.',
      'A GIF maker from pictures, and a GIF frame extractor that saves one frame or all of them as PNG.',
      'Voice, webcam and screen recorders. The recording stays in the tab until you save it.',
    ],
    fixed: [
      'Merging or splitting a PDF whose pages link to each other no longer copies the linked pages along: one page taken from a 50-page document with a contents page is now one page, not fifty. Links between kept pages still work.',
    ],
  },
  {
    version: '0.30.0',
    date: '2026-12-05',
    added: [
      'PDF page tools with thumbnails and typed ranges like 1-3, 7: delete, extract, odd and even pages for manual duplex printing, reorder (with rotate and remove), rotate without re-rendering, reverse, duplicate, interleave scanned fronts and backs, and remove blank pages, with a review before anything goes.',
      'Stamp and lay out PDFs, keeping text as text: page numbers, Bates numbers, headers and footers, a date, a watermark, margins, resize to A4 or Letter, crop, several pages per sheet, and booklet printing.',
      'Inspect a PDF: one overview, page counts for many files at once, page sizes with paper names, fonts and whether they are embedded, attachments, version, colour spaces (is it CMYK?), what takes the space, and a word count. Also remove metadata and flatten form fields.',
      'A PDF viewer with search and bookmarks, a full-screen presentation mode, page or region screenshots as PNG, a text and visual compare, PDF to HTML and PDF to WebP.',
      'Text to PDF, a visual signature you draw, type or upload, an annotator with highlights, boxes, arrows and pen, and a PDF editor that adds page operations to the annotator.',
      'Anyone who wants to sponsor YappyKit can now message @rajeshpillai on X, from the line under the sponsor grid on the home page.',
    ],
  },
  {
    version: '0.29.0',
    date: '2026-12-05',
    added: [
      '20 photo effects with named looks and a before and after view: grayscale, sepia, invert, blur, sharpen, posterize, black and white for scans and signatures, solarize, gamma, hue shift, vignette, duotone, colorize, emboss, edge detection, film grain, pixelate, halftone, pencil sketch, and one gallery page with every look. The preview is instant and the download keeps your format.',
      'A colour blindness simulator for photos and design screenshots, using the Machado matrices in linear light.',
      'Flip, rotate (any angle, or many photos at once), rounded corners, circle crop for profile pictures, borders that fit a whole photo into a square or 4:5 post, split into a grid, combine side by side, and image dimensions with print sizes.',
      'Compare two images with a slider and a count of the pixels that differ, an image viewer with zoom and a colour picker, image to ASCII art, a redactor with solid boxes, an ICO favicon maker, a webcam photo booth with a countdown, and a meme generator.',
      'Search names such as png-to-webp, jpg-to-png and image-optimizer now lead to the converter and compressor that already do the job.',
    ],
  },
  {
    version: '0.28.0',
    date: '2026-12-05',
    added: [
      'QR codes and barcodes. A QR generator that picks its error correction from where the code will be used, Wi-Fi and contact-card QR codes, Code 128, EAN-13, EAN-8 and UPC-A barcodes with the check digit worked out or checked, and a QR scanner that reads an image, a pasted image or the camera. The scanner never opens a link itself, and warns about lookalike sites, shortened links and plain http.',
      'Business documents with totals exact to the cent, tax shown per rate and a PDF in A4 or Letter: invoice, quote, pro forma invoice, receipt, bill, credit note, purchase order, packing slip, expense report and a timesheet invoice. Your own details are saved in this browser only if you tick the box.',
      'File tools: encrypt and decrypt a file with a password (AES-256, with every part checked so a change or a cut is caught), a file size analyzer for folders, a duplicate file finder, a file compare that shows the first differing byte, a ZIP extractor and a ZIP creator, an EXIF viewer that warns when a photo holds its location, and a text redactor for emails, card numbers, IBANs and IP addresses.',
    ],
    fixed: [
      'The photo metadata reader showed the time shifted by your time zone. It now shows the time the camera wrote.',
    ],
  },
  {
    version: '0.27.0',
    date: '2026-12-04',
    added: [
      'A new Social category. Bold, italic, cursive, bubble, small caps, strikethrough and upside-down text, and a fancy text generator with 24 styles at once, each with an honest note that screen readers read these letters badly.',
      'Hashtag and mention extractors, a hashtag formatter, a caption formatter that keeps your blank lines, a character counter that checks one post against nine networks at once, and a thread splitter that numbers each post within its limit.',
      'CSS effect generators with presets and a contrast check: box shadow, text shadow, border radius, glass, neumorphism, neo-brutalism and buttons with a visible focus ring.',
      'Design sizing: px to rem, a clamp() generator that keeps text zoomable, type scale, viewport units, spacing scale, 8px grid, golden ratio, aspect ratio and DPI.',
      'A contrast checker that suggests the nearest passing colour, a palette generator, lorem ipsum, a CSS formatter, CSS patterns, seeded CSS blobs and a background image generator.',
    ],
    fixed: [
      'The CSS generators no longer scroll sideways on a phone.',
    ],
  },
  {
    version: '0.26.0',
    date: '2026-12-04',
    added: [
      '58 everyday tools. Unit converters for length, weight, temperature, volume, area, speed and bytes, plus one converter for all of them, a screen resolution calculator and a running pace calculator. Type "6 ft" or "70 kg" and see it in every unit at once.',
      'Maths: average, weighted average, exponents and roots, factorials, logarithms, modulo, a prime checker with factors, GCD and LCM, fractions, proportions, ratios, a quadratic solver with the working, Roman numerals, a scientific calculator and number to words.',
      'Random: a dice roller that reads notation like 3d6+2, a coin flip, random numbers, a random picker for a pasted list, random names and random colours.',
      'Money and health: percentages, percentage change, stacked discounts, tips, splitting a bill to the cent, unit price, BMI and daily calories. Growth and running costs: CAGR, inflation, the rule of 72, a savings goal, SIP, fuel cost and electricity cost.',
      'Dates and time: date difference, adding days, age, working days with your own holidays, week numbers, durations, adding times, ISO 8601 formats, relative time, a countdown, a timer, a stopwatch with laps and a pomodoro timer. The timers keep correct time in a background tab.',
    ],
    fixed: [
      'Date and time pickers now follow the dark theme, so their calendar icon is visible.',
      'ISO week and ordinal dates for the years 0 to 99 are no longer read as 1900 to 1999.',
    ],
  },
  {
    version: '0.25.0',
    date: '2026-12-04',
    added: [
      'A new Work and money category, with 17 calculators. Advertising: cost per click, cost per thousand impressions, click-through rate, return on ad spend and conversion rate, each able to work out whichever number is missing. Pricing: markup, profit margin, break-even and commission, with tiered rates, and revenue projected with monthly growth. Pay and loans: mortgage with tax and insurance and a year-by-year table, simple interest, ROI with the annualized return, hourly to yearly salary, and the freelance rate you need to reach an income goal. Also a VAT calculator that adds or removes VAT at any rate.',
      'Amount in Words writes a money amount out for a cheque or invoice, in the international system or with lakh and crore.',
      'A UTM link builder that also reads the tags back out of a campaign link, Text to Octal, and Browser Info, which shows what your browser reports about itself, ready to paste into a bug report.',
      'Every page now shows where it sits: Home, then its category, then the page itself. About, Privacy, Terms, Contact, How it works and the build guides have the trail too, and search engines are given the same trail.',
      'More addresses lead to the tool you were looking for: /decrypt-text opens Encrypt Text, and /random-hex, /random-base64 and /secret-generator open Random String.',
    ],
  },
  {
    version: '0.24.0',
    date: '2026-12-04',
    added: [
      '34 data tools. JSON: formatter, minifier, validator, escape and unescape, sort keys, flatten and unflatten, YAML to JSON and back, a JSONPath tester, JSON Schema and TypeScript generators, a diff, JSON to CSV and a tree viewer. Big numbers and key order are kept exactly as written. CSV: CSV to JSON, formatter, validator, delimiter converter, CSV to TSV and back, column merger and splitter, and a mock CSV generator. Tables, which also open Excel files: an analyzer, charts saved as PNG or SVG, a cleaner, a duplicate row finder, a missing value finder, and sort and filter. Numbers: statistics, standard deviation, and quartiles and percentiles. Plus a mock data generator for JSON, CSV and SQL.',
      '34 text tools. Counters for words, characters, sentences, paragraphs and lines, reading time and a text analyzer. Line tools: sort, remove duplicates, remove empty lines, remove extra spaces, trim, reverse, shuffle and number lines. Clean-up: a text cleaner, smart quotes to straight, fancy text to plain text and strip HTML tags. Finding: find and replace, duplicate words, repeated phrases, and extracting emails, URLs, phone numbers and numbers. Markdown: preview, editor, formatter, diff, table of contents, link extractor, Markdown to HTML and HTML to Markdown.',
      'Password, passphrase and PIN generators, each sized to what the password is for, with its strength in bits. Encrypt Text seals a message with a password (AES-256-GCM, with the key made by PBKDF2-SHA-256 over 600,000 rounds) on your device.',
      'Regex match extractor and regex splitter, text to binary and back, and a GitHub URL parser that gives the raw, clone and ZIP links for any GitHub address.',
      'More addresses lead to the tool you were looking for, such as /pdf-to-jpg, /text-diff, /unix-timestamp and /timezone-converter.',
    ],
    fixed: [
      'The release notes behind the version number in the footer now load when you open them, instead of with every page.',
    ],
  },
  {
    version: '0.23.0',
    date: '2026-12-04',
    added: [
      'A new home page, laid out like a board game. The tool categories are spaces around a track. Drop a file on the board and only its first few bytes are read, to see what kind of file it is; the spaces whose tools can open it light up, and the tool you pick receives the file straight from memory. Nothing is uploaded or stored. Starred and recently used tools collect in Your hand, kept on this device.',
      'The tools are now sorted into 13 categories instead of 6, each with its own page and colour. Old links to the Fonts category go to Design.',
      'PDF to Text, which copies all the text out of a PDF, page by page. It replaces the text recognition that was in the document scanner.',
      '73 new developer and everyday tools, in English. Network: subnet and CIDR calculator, subnet splitter, IP range to CIDR, IPv6 calculator, IP address converter. Encoding and text: Base64, URL, HTML entities, hex, Base32 and Unicode escapes, case converter, slug generator, ROT13, Morse code, regex escape, whitespace visualizer, Unicode inspector, URL cleaner, SQL IN clause builder and a diff checker. Formatters: CSS and HTML minifiers, HTML, SQL, XML and YAML formatters, a SQL minifier and an XML validator. Requests: request code generator, cURL converter and an HTTP client. Security: hash generator, file hash, JWT decoder and generator, TOTP codes, and RSA, key pair and SSH key generators. Generators: UUID, Nano ID, random strings, mock JSON, .gitignore, git branch names, conventional commits and image to Base64. Code: a regex tester, HTML and JavaScript playgrounds, HTML to PDF, a hex viewer and a SQL insert generator. References: HTTP status codes, HTTP headers, MIME types, an ASCII table, git commands with undo recipes and common regex patterns. Calculators: timestamps, cron expressions, SemVer ranges, chmod permissions, number bases, URL and query string parsing and building, user-agent strings, compound interest, loans and EMI, and a gradient generator. Keys, tokens and passwords are made on your device and never put in a link.',
      'Sponsors. One sponsor card on each tool page, below the guide and away from the tool itself, and a Sponsored by section on the home page. They are plain links with text and logos served from this site: no ad network and no sponsor scripts. A sponsor link tells the sponsor it came from YappyKit, and nothing more.',
      'YappyKit is now run by Rajesh Pillai as an independent developer, in place of Algorisys Technologies. The footer, the About and Contact pages, the Terms of Use and the Privacy Policy all name the same person, and the footer links to @rajeshpillai on X. Nothing about how the site handles your files or data has changed.',
    ],
    fixed: [
      'In the dark theme, the Privacy Policy link in the footer note was the browser\u2019s default dark blue and almost invisible. It now uses the theme\u2019s text colour.',
      'Code you run in the HTML and JavaScript playgrounds or HTML to PDF could send what you had typed to another site by moving its own preview frame to a web address. Those pages now refuse to load any other site into the frame. The playgrounds also block network requests from your code, as before.',
      'The SQL insert generator now stops at 5 MB of input and says so, instead of freezing the page on a very large paste.',
    ],
  },
  {
    version: '0.22.2',
    date: '2026-10-31',
    fixed: [
      'In the Mermaid editor, choosing an example replaced whatever was in the editor straight away, including a diagram you had just pasted in. It is easy to take that menu for something that acts on your own code, so the work was lost unless you read the note saying Undo would bring it back. It now asks first whenever the editor holds a diagram of your own, and replaces without asking only when the editor is empty or shows an example you have not changed. The menu now reads Load an example, which says what it does.',
    ],
  },
  {
    version: '0.22.1',
    date: '2026-10-04',
    fixed: [
      'In Firefox on a phone, every page scrolled sideways and the search box in the header was squeezed to nothing. Firefox was showing things meant only for wide screens, such as the No file uploads label, because a rule for hiding a scrollbar had been merged with the rule that hides those items, in a form Firefox rejects as a whole. The two are now separate, so Firefox hides them again, and a test checks the stylesheet for that pattern on every change.',
      'Some text boxes were slightly wider than the space they sit in on a phone, so the page could be nudged sideways: the message boxes in the stream timer, and the text boxes in Markdown to PDF, the font checker, the font stylist and the watermark tool. They now fit exactly.',
    ],
  },
  {
    version: '0.22.0',
    date: '2026-10-04',
    added: [
      'A world clock that doubles as a meeting planner, at /world-clock. Your own time zone is the first clock, read from your device, so nothing about your location is looked up. Add cities by name, by a nearby city, by country or by abbreviation: "Bangalore", "USA" and "PST" all work, and every time zone your browser knows is searchable behind about fifty popular cities. Each clock shows its hours across your day, shaded for the working day where it is. Drag the time or click an hour and every clock moves to that moment, so you can see that 7 in the evening in India is 9:30 in the morning in New York. Daylight saving changes come from your browser’s own time zone rules, on the right date in each country. Your clocks are remembered on this device, and a share link sends the same set of cities to someone else.',
    ],
  },
  {
    version: '0.21.0',
    date: '2026-09-25',
    added: [
      'A Mermaid diagram editor, at /mermaid-editor. Type Mermaid on one side and the diagram draws on the other as you go. When a line is wrong, that line is underlined with Mermaid’s message, and the last version that worked stays on screen instead of vanishing mid-keystroke. Mermaid numbers lines without its front matter and comments, so its error line is mapped back to the one you typed. Drag and zoom large diagrams, start from an example of any common type, open a .mmd file or a README (its first Mermaid block opens), and save as SVG or as a PNG sized for a document, slides or print. Share links carry the diagram inside the link after the #, the part a browser never sends to a server, so nothing is uploaded to share one. Diagrams run in Mermaid’s strict mode, which a diagram cannot switch off.',
    ],
  },
  {
    version: '0.20.2',
    date: '2026-09-21',
    fixed: [
      'Google Analytics loaded but never recorded a visit. The small piece of code that hands it instructions passed them in a form it silently ignores, so it never sent a single page view. It now passes them the way Google expects. Nothing else changed: it still runs only outside the EEA and the UK, and it still never sees your files.',
    ],
  },
  {
    version: '0.20.1',
    date: '2026-09-13',
    fixed: [
      'The Beta label added in 0.20.0 was easy to miss: a pale blue tint that barely stood out from the card behind it, especially in the light theme. It now sits on a solid amber background with dark text, in both the light and dark themes, at a contrast of 7.1 to 1 in light and 10.5 to 1 in dark, so the tools still being tested are obvious at a glance.',
    ],
  },
  {
    version: '0.20.0',
    date: '2026-09-13',
    added: [
      'Split a video into parts, at /split-a-video: parts no longer than 15, 30 or 60 seconds, the limits stories and WhatsApp statuses have, or a number of equal parts. The length of every part is shown before anything is encoded, and the parts come back as separate MP4s or together in one ZIP. Every cut lands on the exact frame, so a 30 second part is 30 seconds and not a few over, which would get it refused.',
      'Join videos into one, at /join-videos. Add the clips, put them in order and export a single MP4. The first clip sets the size and frame rate; a clip of a different shape is fitted inside with black bars instead of being stretched, and a clip with no sound gets silence. Each clip’s sound is made exactly as long as its picture before joining, so it stays in sync to the end: with three mismatched clips, a sound one second into the last clip landed exactly where it belongs.',
      'A Beta label on the tools that are live but still being tested thoroughly: every video tool, and the document scanner with its text recognition. They work and nothing about them is uploaded, but they meet whatever a phone or screen recorder produced, so the label asks you to check the result before relying on it.',
    ],
  },
  {
    version: '0.19.0',
    date: '2026-09-13',
    added: [
      'Save a frame from a video as a full-resolution PNG or JPEG, at /save-a-frame-from-a-video. Pause near the moment you want, then step one frame at a time with Previous frame and Next frame, or the , and . keys, until it is exactly right. Keep as many frames as you like, each named after the moment it came from, or copy one straight to the clipboard. There is no video engine to download: your browser already decodes the frame to show it, and it is copied at the video’s own size, so a 4K video gives a 3840 by 2160 image however small the player looks. Stepping lands on the very next picture the video contains, including in recordings whose frame rate changes, and works the same in every browser. A video only works if this browser can play it, and the page says so when it cannot.',
    ],
  },
  {
    version: '0.18.0',
    date: '2026-09-13',
    added: [
      'Add text, arrows, boxes, circles and callouts to a video, at /add-text-and-arrows-to-a-video. Draw them on the paused video, give each one the whole clip or only the seconds you set, and export an MP4 with them burned in. The preview and the export are painted by the same code with your browser’s own fonts, so an arrow lands in the file exactly where it sat in the preview. Text is outlined or placed on a box in black or white, whichever reads better against its colour. You cannot move an annotation after drawing it yet: remove it and draw it again.',
      'Resize a video for Reels, TikTok and Shorts, at /resize-video-for-reels-and-tiktok. Choose vertical 9:16, square, 4:5 or landscape, then either Fill the frame, which crops and lets you drag the picture to choose what stays, or Show everything, which keeps the whole picture over a blurred copy of itself. The preview is the shape of the output and shows exactly the part of the frame that ends up in the file. The picture is never scaled up.',
      'Mute a video, at /mute-a-video, and extract its sound as MP3, M4A or WAV, at /extract-audio-from-video. Neither re-encodes the picture. A muted video keeps its original frames bit for bit and has no audio track at all, so even a long recording is done in seconds, and it stays in its own format, so a WebM stays a WebM. Extracting copies the sound untouched when it already is the format you asked for, such as the AAC in most MP4s saved as M4A, and encodes it only when it has to. A video with no sound says so instead of failing.',
      'Speed up or slow down a video, at /speed-up-a-video, all of it or only the parts you select: race through a setup at 4× and keep the explanation at normal speed in one export. Voices keep their normal pitch at every speed, checked down to a quarter speed. Or type a length, such as 1:00 for a Short, and the speed is worked out for you. Playing the video on the page plays each part at its speed, so you can check it before exporting.',
      'Turn part of a video into a GIF or animated WebP, at /video-to-gif, under 1, 2 or 5 MB. You pick the size limit rather than a width and frame rate, and the page works those out, making the file again smaller if the first attempt is too big. The result says exactly what size and frame rate it ended up with, and if even the smallest version cannot get under the limit it says so rather than handing over a file that will be refused. GIFs get a palette built from your clip and store only what changes between frames, so screen recordings come out especially small; animated WebP is often a tenth of the size.',
    ],
  },
  {
    version: '0.17.2',
    date: '2026-09-13',
    fixed: [
      'Trimming a video into several pieces could lose the sound after the first join. Cut a section out of the middle of a long recording and the export played the first piece with its audio and everything after it in silence: on a two and a half hour lecture, cutting out the middle came back with 14 minutes of sound under 29 minutes of picture. Every piece now keeps its audio. A short test clip did not show the problem, which is how it went unnoticed; it depended on the recording, most likely on how long a stretch was cut out.',
      'Trimming several pieces out of a long video is now far faster, and the progress bar no longer stands still between pieces. The trimmer used to decode the whole video from the start and throw away the parts you cut, so keeping two half-minute pieces two hours apart meant decoding two hours of footage first. Each piece is now read by jumping straight to it, and nothing you removed is decoded at all. On that lecture, the same two pieces took about two and a half minutes the old way and six seconds the new way, with every frame of the result identical. The note added in 0.17.1 explaining the pause is gone, because the pause is.',
    ],
  },
  {
    version: '0.17.1',
    date: '2026-09-13',
    fixed: [
      'Releasing a new version reloaded every open tab, including one in the middle of encoding a video. The site updates itself in the background so nobody sits on an old build, and the way that was set up, the moment a new version arrived the page reloaded on the spot and took the video, the edits and the unfinished export with it. So every release quietly cost anyone mid-export their work. A new version now waits while a video tool is holding a file, and is picked up when you leave the page. This covers the video compressor, trimmer and blur tool, which are where an export can run for many minutes; the other tools still update straight away.',
      'When the video tools failed they said "Trimming failed." and nothing else, which gave no way to tell a video the engine could not read from a browser running out of memory. The cause was being thrown away twice. The video engine reports a failure as plain text rather than as an error object, and the page only printed errors it recognised, so the text was dropped; and a failed encode does not raise an error at all, it quietly returns a failure code, which nothing checked, so the export went on to look for a file that was never written. The failure code is now checked, and the message now carries the line the engine printed about what went wrong, such as "No such filter" or "Cannot allocate memory", on the trimmer, the compressor and the blur tool. This does not fix whatever made a long video fail; it makes the next failure say why.',
      'Cutting a section out of the middle of a long video could make the progress bar stand still for minutes, which looks exactly like a frozen tab. It was working: joining several pieces means the engine reads through the part you removed, and on a two hour recording that took four and a half minutes with nothing moving. The trimmer now says so under the progress bar while it happens.',
    ],
  },
  {
    version: '0.17.0',
    date: '2026-09-13',
    added: [
      'A tool for blurring faces, number plates and screens in a video, at /blur-a-face-in-a-video. Drag a box over what should be hidden and it is blurred into the video for the whole clip, or for only the seconds you set, with Start here and End here buttons that time a box to the frame you are paused on. Add as many boxes as you need. The blur is painted into the pixels and the video is encoded again, so it cannot be switched off or removed from the file afterwards, which also means an export takes at least as long as the video plays. The first run downloads the video engine, about 30 MB, which is then cached. MP4, MOV and WebM all work, the export is an MP4, and nothing is uploaded, which matters more for this tool than most: a clip you are blurring for privacy should not reach someone else\u2019s server on the way.',
      'Two choices on that page are stated plainly rather than left for you to discover. There are two strengths, and only one of them is for privacy. Unrecognisable scales the blur to the size of each box and repeats it until no structure is left inside; Softened is for tidying a background, and a face blurred that way can still be recognised, so the page says not to use it to hide anyone. And a box does not follow a face that moves. It stays where you drew it for the span you give it, so a subject who walks across the frame needs a larger box or several boxes with different timings. Following a face automatically needs a face detection model, which this tool does not have.',
    ],
  },
  {
    version: '0.16.1',
    date: '2026-09-11',
    fixed: [
      'Refreshing the page in the middle of a break restarted the countdown at its full length. The message, the colours and the length were remembered on the device but the run itself was not, so a reload two minutes into a five minute break put the whole five minutes back on the clock in front of whoever was watching. The run is now remembered as well, and because the timer records the moment it will reach zero rather than counting seconds off one at a time, picking it back up is exact: a break reloaded two minutes in comes back with two minutes gone, and one that ran out while the page was closed comes back finished rather than counting down a second time. It is not kept forever. A run survives for about as long again as the timer itself lasted, so refreshing mid-break restores it while opening the tool the next morning does not ring a bell and throw confetti at an empty room, and pressing reset still clears it outright. One limit is worth knowing, and the page now states it rather than leaving you to find out: a restored countdown cannot arrange its bell until you press something, because a browser will not let a page make a sound until you have interacted with it.',
      'Starting a timer briefly showed a second that was never on it. Press start on a five minute break and the clock read 5:01 for a moment before settling to 5:00. The clock is worked out by subtracting the current time from the moment the timer ends, and the current time was being re-read on a schedule rather than at the instant the button was pressed, so the subtraction came out a fraction longer than the length you had set. The display always rounds up, which is deliberate and is why a five minute timer reads 5:00 on its first frame instead of 4:59, and that rounding turned the fraction into a whole extra second. Both now come from a single reading of the clock. Pausing, adding a minute and taking one off were wrong in the same way and are fixed with it.',
    ],
  },
  {
    version: '0.16.0',
    date: '2026-09-11',
    added: [
      'A countdown timer built for livestreams, at /stream-countdown-timer. Set how long the break is, write the message your audience should see, and open a separate display window carrying nothing but the clock and that message. You capture that window in OBS, so pausing, editing the wording or adding a minute never appears on the broadcast. Emoji work anywhere in the message, including flags and family emoji, which are several characters joined together and are usually the first thing a text box breaks. The background can be set to a key colour and chroma keyed out into an existing scene. A bell rings at zero, synthesised in the browser rather than downloaded, with a test button so you can check the level before going live, and on Chrome and Edge you can send it to a specific output device. Confetti at the end, unless you turn it off or your system asks for reduced motion. Nothing is uploaded and nothing about the stream is transmitted anywhere.',
      'Two decisions inside that timer are worth stating, because they are the difference between a countdown that works behind streaming software and one that does not. Browsers deliberately slow down timers in tabs you are not looking at, which after a few minutes means about one wake a minute, so a clock that counts by subtracting a second at a time falls minutes behind exactly when it matters. This one records the moment it will reach zero and works backwards from the clock, so a slowed tab changes how smoothly the digits move and never what they say. The bell has the same problem and needs a different answer, because something has to be awake to make a sound: it is handed to the audio system when you press start, booked for a specific time, and the audio system rings it on schedule whatever the page is doing.',
    ],
  },
  {
    version: '0.15.1',
    date: '2026-09-09',
    fixed: [
      'On a tool page the new header menu did not show which section you were in until the page had finished loading its code. The menu is written into the page twice, once as plain HTML that arrives with it and once by the app that takes over afterwards, and the two were deciding what to highlight by different rules: the plain copy knew a category page belonged to its own category but did not know that a tool belongs to one. So the highlight was missing on arrival and then appeared, and anyone reading the page without JavaScript never saw it at all. Both now ask the same question of the same code.',
    ],
  },
  {
    version: '0.15.0',
    date: '2026-09-09',
    added: [
      'A menu in the header, and a page behind each item: /images, /pdf, /videos, /spreadsheets, /fonts and /device-tests, each listing only the tools of that kind, and each translated into all twelve languages. Coming back a second time no longer means reading the home page again to reach a tool you already know you want. The menu is on every page and marks the section you are in, so a tool page tells you where it sits rather than leaving you to work it out. No tool address changed: these are pages that gather the tools, not folders the tools moved into, so every link anyone has saved still works.',
    ],
    fixed: [
      'The header could be a row taller in Chrome than in Firefox. It was a single wrapping row, and a wrapping row will not shrink a search box below its natural width unless it is told it may: that natural width is a number each browser picks for itself, and Chrome picks a larger one, so the same window wrapped in one browser and not the other. The header is now a fixed height and measures the same in both. While it was open it was also given the same left edge as the rest of the page, which it had never had.',
      'Anything the page scrolled to landed underneath the header, which stays at the top as you scroll. That was the "How it works" link on the home page arriving mid-heading, and, more seriously, the top of a document in the redaction tool sitting under the header, where a box drawn across it hit the header instead of the page. Scrolling now stops below the header.',
    ],
  },
  {
    version: '0.14.1',
    date: '2026-09-08',
    fixed: [
      'The "Cut this out" button on the video trimmer was unreadable: black text on the dark theme, at a contrast of 1.18 to 1 where the standard asks for 4.5. It was asking the component library for a button style called "secondary", which that library stopped having some time ago, and an unknown style name yields no colours at all rather than an error, so the button rendered with none. Our own description of the library still listed the old names, which is why nothing caught it. That description now matches the library, so the same mistake is a compile error instead of something you have to notice by looking; the button is now outlined and reads at 14.4 to 1 on dark and 12.5 to 1 on light.',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-09-08',
    added: [
      'A video trimmer, at /trim-a-video. It keeps the part you want and, unlike most browser trimmers, it will also take a section out of the middle and join what is left back together, as many times as you need. Cuts land on the frame you chose: the clip is re-encoded rather than sliced at the nearest keyframe, which is the reason a trimmed clip so often starts a second or three before the point you asked for. That accuracy is paid for in time, so expect the export to take roughly as long as the part you kept, and the first run downloads the video engine, about 30 MB, which is then cached. MP4, MOV and WebM all work, and so do GIFs: a GIF cannot be scrubbed in a browser, so its length is read out of the file itself and the cut points are set by time, with the result written as an MP4 that plays anywhere and is far smaller. Nothing is uploaded.',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-09-08',
    added: [
      'A Markdown to PDF tool, at /markdown-to-pdf. Drop in a .md file or paste the text, and it is typeset as a document rather than dumped as monospaced text: headings sized by level with a rule under the top two, nested lists, blockquotes, fenced code blocks that wrap instead of running off the page, GFM tables whose columns are measured from their contents, and links written in as real annotations so they still work when clicked. Page breaks never leave a heading stranded at the foot of a page. Only the fourteen fonts every PDF reader already has are used, which keeps the file small and embeds nothing, and the cost of that is stated rather than hidden: text outside Latin and accented European, so CJK, Cyrillic, Greek, Hebrew and Arabic, cannot be drawn, and the tool names the exact characters it had to replace instead of handing back a page of question marks.',
    ],
    fixed: [
      'On seven tools the label above the file picker was not attached to the picker, so clicking the words did nothing: the image compressor, the metadata remover, the PDF compressor, the video compressor, the document scanner, the passport photo tool and the spreadsheet comparison. Only the button inside the control responded, while the other nineteen tools had always worked either way. All of them are now wired, which also means a screen reader announces the control by its label instead of as an unlabelled file input.',
    ],
  },
  {
    version: '0.12.1',
    date: '2026-09-07',
    fixed: [
      'The new pages were only reachable from the footer. The home page now links to the full explanation from the "check it yourself" note, the About page links to it from its own summary of the same subject, and the explanation hands you on to the per-tool build guides. A link in a footer is somewhere a reader arrives by accident; these are where someone is already reading about the thing.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-09-07',
    added: [
      'Build guides, at /build: step-by-step accounts of how six of the tools here were actually made, including the engine choices, the real code and the mistakes. They are separate pages rather than more text on the tools, so anyone who just wants to drop a file in is not scrolled past a tutorial to reach it. English only, because they are long technical writing whose value is precision and a machine-translated approximation of a precise claim is just a wrong one.',
      'A page explaining how the whole site works, at /how-it-works. What actually runs where, why the engines are compiled rather than reimplemented, where a file lives while a tool runs, what does still touch the network, and the honest limits of doing this locally. It opens by telling you how to disprove the entire claim in your own browser, because every tool site that does upload your files also promises they are safe.',
      'A contact page, in all twelve languages, with a section on what we genuinely cannot do: we cannot recover a password you have lost or return a file you processed here, because we never had either. Those are consequences of how the site is built rather than policies, and saying so once is fairer than answering it one email at a time.',
    ],
    fixed: [
      'The site named two different operators. The footer said Algorisys Technologies while the About page, the Terms and the Privacy Policy described a personal project run by an individual. Algorisys Technologies is the operator, and is now named consistently everywhere, with the contact address held in one place so the four pages cannot drift apart again.',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-09-06',
    added: [
      "Password-protect a PDF, and take the password back off. This is real encryption rather than a permissions flag: the contents are enciphered with AES-256 using a key derived from the password, so a reader without it has nothing to show. That is worth distinguishing, because a PDF can also be marked \"do not print\" or \"do not copy\" while remaining completely unencrypted, and those marks are a request to the reader software that any program may ignore. One password is set, used both to open the document and to govern permissions: a PDF can carry two, and a file with only an owner password opens for anybody who double-clicks it while still appearing as protected in every summary, which is the misunderstanding this tool exists not to ship. There is no cipher to choose, because AES-256 is the only defensible answer and the weaker RC4 options are refused outright. The password is asked for twice, since a typo in a field you cannot read produces a file that opens with something you do not know, and it is capped at the 127 bytes the standard actually holds rather than being silently truncated past that. The work is done by qpdf compiled to WebAssembly, on your device: neither the file nor the password is ever sent anywhere, which also means a forgotten password cannot be recovered by us or by anyone.",
    ],
  },
  {
    version: '0.10.0',
    date: '2026-09-06',
    added: [
      "Convert CSV to Excel and back. The conversion itself is a library call; the tool exists for the three ways the result is wrong on somebody else's machine, none of which are visible on the machine that did the converting. A UTF-8 CSV without a byte order mark opens in Excel on Windows as the ANSI code page, so an accented name arrives mangled: three bytes fix that and they are on by default. Excel also rewrites what it imports, turning a postcode of 01234 into 1234 and a sixteen-digit order number into 1.23457E+15 with the digits gone rather than merely hidden, so in an .xlsx those values are pinned as text before Excel can guess. The rule is deliberately narrow, because marking every cell as text would stop real numbers being numbers and break every formula downstream. Cells beginning with =, + or @ are formulas to a spreadsheet, which is how a workbook built from someone else's data runs their code on the machine that opens it; those are counted and reported rather than quietly rewritten, since editing your data uninvited is its own mistake. The delimiter is detected by which candidate splits every line into the same number of fields rather than by which appears most often, because prose beats a semicolon on a raw count. Every sheet of a workbook is converted, not just the first.",
    ],
  },
  {
    version: '0.9.0',
    date: '2026-09-06',
    added: [
      'Rename images in bulk. Number them in order, name them by the date each photo was taken, or tidy up the names they already have. Numbers are padded to the width of the batch, because a file manager sorts names as text and photo-10 otherwise comes before photo-2, which is the exact problem the tool exists to fix. Names are made safe for Windows, including the reserved device names it still refuses, and no two files can come out with the same name. Nothing is re-encoded: the bytes go into the archive untouched, which makes it the one image tool here that cannot cost any quality.',
      'An llms.txt at the root of the site, in the format proposed at llmstxt.org, generated from the same catalogue as the sitemap so it cannot list a tool that does not exist or miss one that does.',
    ],
    fixed: [
      'Every tool now has an automated browser test, and the checks run on every push. The browser suite had covered only the older tools, and one of its own tests had been failing unnoticed since 0.2.0 because nothing ran it.',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-09-06',
    added: [
      'Crop an image by dragging the part you want. The resizer centre-crops, which is the only defensible default when a tool cannot know what the subject is; this is the answer for when the subject is off to one side. Ratios are worked out in pixels rather than in the fractions a selection is stored as, because a fraction is not a shape: half the width and half the height of a 2000 by 1000 photo is 2:1, not square, and that is the difference between a square crop and a nearly square one a platform rejects.',
      'Split a long screenshot into pieces that miss the text. An even division puts each cut wherever the arithmetic lands, which is as likely to be halfway down a line of characters as anywhere else. Each cut is allowed to move about a line and a half to the quietest row nearby, so it falls in the gap between paragraphs instead of through a word. Only the rows a cut could reach are read: scoring a whole 1,000 by 20,000 capture would mean 80 MB of pixels, and all but a few hundred of those rows were never candidates.',
      'A colour picker and palette extractor. Every swatch is a real pixel from the image rather than the average of a group, because the average of a red flower and a green leaf is a mud brown that appears nowhere in the picture. The shares are measured by assigning each pixel to its nearest swatch, since median cut gives its boxes equal populations by construction and reporting those would call a photo that is mostly sky evenly balanced. Each colour reports its WCAG contrast on white and on black, which is what decides whether text will read on it.',
      'The metadata cleaner now takes PDFs as well as photos, stripping the title, author, subject, keywords, creator, producer and both timestamps while copying the pages through untouched.',
      'The image compressor now takes several photos at once, returning a ZIP. Each image is decoded, searched and released one at a time, so a batch of large photos does not need all of them in memory together.',
    ],
  },
  {
    version: '0.7.0',
    date: '2026-09-06',
    added: [
      'Resize an image to an exact size. Give the width and height, and if the photo is not that shape it either crops to fill or gets a border. Which one is about to happen is stated before you press the button, and stretching is not offered at all: it is the only option that needs no decision, which is why other tools default to it and why a stretched face always looks wrong.',
    ],
  },
  {
    version: '0.6.0',
    date: '2026-09-06',
    added: [
      'Redact a document or photo. The boxes are burned into the pixels rather than drawn on top, so what was underneath is destroyed rather than covered. A black rectangle laid over a PDF hides text on screen while leaving it in the file, which is how documents get published with their secrets intact; this cannot fail that way, at the cost of the output no longer being searchable.',
      'PDF to images: every page as a JPG or PNG, at a resolution chosen by what the pictures are for rather than by a number of dots per inch.',
      'Clean up a spreadsheet: remove duplicate and blank rows, trim the stray spaces that break every lookup, and mask or delete the columns a recipient does not need. Trimming runs before the duplicate check, which is why duplicates that other tools miss are caught here.',
      'The PDF splitter can also split by file size. Pages are packed in order until the next one would not fit, measured rather than estimated, and nothing is re-encoded.',
    ],
  },
  {
    version: '0.5.0',
    date: '2026-09-06',
    added: [
      'The home page can say how many people used the tools in the last 30 days. The figure is counted when the site is built rather than by the page, so no visitor is measured to display it, and it is rounded down so it never overstates. It stays hidden until there is a number worth stating.',
      'Cloudflare Web Analytics now runs alongside Google Analytics to produce that figure. It sets no cookies, and like Google Analytics it does not run at all for visitors in the EEA or the UK. Both are named in the Privacy Policy.',
    ],
  },
  {
    version: '0.4.0',
    date: '2026-09-06',
    added: [
      'The tool list filters by kind: images, PDF, video, data and files, text and fonts, device tests. Every tool is still listed on the page itself, so nothing is hidden from a search engine or from a visitor without JavaScript.',
      'The PDF tools take a pasted file. A document copied in a file manager arrives on the clipboard the same way a screenshot does, so Ctrl+V works on the splitter, the merger and the compressor, and the file inspector accepts anything at all.',
      'The home page states how many tools there are, counted from the catalogue so it cannot go stale.',
    ],
    fixed: [
      'Borders were not drawing anywhere on the site. The utility classes only ever set a width, and a border with no style renders as nothing, so file inputs, result tables, tool cards and the footer rule were all flat. Every one of them has its outline back.',
      'The top of the home page had two lots of spacing doing the same job, which pushed the first line of text further down than it needed to be.',
    ],
  },
  {
    version: '0.3.0',
    date: '2026-09-06',
    added: [
      'PDF splitter: keep the pages you need, put them in the order you want, or split a document into one file per page. Pages are copied rather than re-rendered, so text stays selectable and each page keeps its own size.',
      'The page list is written the way a print dialog writes it, like 1-3, 7. Leaving the end open with 8- takes everything from page eight, and writing a span backwards, like 10-1, reverses the document.',
    ],
  },
  {
    version: '0.2.1',
    date: '2026-09-06',
    added: [
      'The tools section on the home page says how many tools there are. The number is counted from the catalogue, so it cannot go stale the next time one ships.',
    ],
  },
  {
    version: '0.2.0',
    date: '2026-09-06',
    added: [
      'Paste an image straight into a tool with Ctrl+V, or Cmd+V on a Mac. Every tool that takes images accepts it, so a screenshot no longer has to be saved to disk first just to be picked up again.',
      'File inspector: what a file really is, read from its leading bytes rather than its name, and what it carries with it. The location a photo was taken, the author and producing software of a PDF, and whether a Word or Excel document contains a macro project.',
      'Image converter: HEIC from an iPhone, plus WebP, AVIF, PNG and JPEG, converted to whichever format the site in front of you accepts. Several at once, at full resolution, with the batch available as a single ZIP.',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-09-04',
    added: [
      'Watermark tool: sign a photo in the corner, or tile a mark across a scan so it survives being cropped.',
      'Every tool page now says which browsers run it, worked out from what the tool actually needs rather than from a hand-kept list.',
      'Tool pages name the browsers that are genuinely better where that is a fact about the tool, and stay quiet where it would only be an opinion.',
      'This version panel, with a refresh button for when a new version is out and the old one is still cached.',
    ],
    fixed: [
      'Four tools overstated their browser support. The image compressor, screenshot stitcher and PDF compressor prefer an offscreen canvas that Firefox only shipped at 105, and the video compressor prefers WebCodecs that Firefox only shipped at 130. All four advertised the lower floor with no qualification.',
      'Tool pages carried two ARIA live regions, so a screen reader announced the browser support verdict as though it were the result of something you had just done.',
    ],
  },
];

/** The newest release, which is the one these notes are about. */
export const LATEST = RELEASES[0]!;
