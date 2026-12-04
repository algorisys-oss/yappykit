import type { ToolCopy } from '../types';

/** QR Code Scanner: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'QR Code Scanner: Read a QR From an Image or Camera | YappyKit',
  seoDescription:
    'Read a QR code from a photo, a screenshot or your camera, right in the browser. Links are shown and checked for lookalike tricks, never opened by themselves. Nothing is uploaded.',
  heroTitle: 'QR Code Scanner',
  heroNote:
    'Pick or paste an image with a QR code in it, or use your camera. You see what the code says before anything happens, with a warning when a link looks like a trick.',
  content: {
    howItWorks: [
      'The image is decoded in your browser and scaled down to at most 1,200 pixels on its long side, which is plenty for most codes. If no code is found and the photo is bigger, it tries again at 2,400 pixels, for small codes in large photos.',
      'Where the browser has a built-in barcode reader (Chrome on Android, macOS and ChromeOS, and Safari 17 and later), that reads the code. Everywhere else the jsQR library reads it in a background worker, so a big photo does not freeze the page.',
      'Nothing is opened by itself. A link is taken apart first: the page names the site it really goes to and warns about common tricks, such as a known name used as a prefix, letters from other alphabets, a raw IP address, a link shortener or an unencrypted address. You then choose whether to open it.',
      'Wi-Fi codes are shown as the network name and password, and contact cards, email addresses and phone numbers are labelled for what they are.',
    ],
    steps: [
      'Choose an image with a QR code, or copy a screenshot and paste it with Ctrl+V or Cmd+V.',
      'Or press "Scan with the camera", allow access, and hold the code in view until it is read.',
      'Read what the code says, and any warnings about the link.',
      'Copy the text, or open the link yourself if you trust the site it names.',
    ],
    tips: [
      'A screenshot is usually the easiest source. Crop it close to the code if the page around it is busy.',
      'For a photo, keep the whole code in the frame with its white border showing, and avoid glare.',
      'Check the site name, not the whole link. A long address can start with a familiar name and still go somewhere else.',
      'A QR code stuck over another one, on a parking meter or a poster, is a common trick. Look for the edge of a sticker.',
    ],
    faqs: [
      {
        q: 'Is the image uploaded anywhere?',
        a: 'No. The image is read by code running in this tab, and camera frames never leave the device. Nothing is stored after you leave the page.',
      },
      {
        q: 'Why does the camera button not appear?',
        a: 'Browsers only offer the camera to secure (https) pages, on a device with a camera, and some block it in private windows or embedded views. When it is missing, upload a photo or screenshot of the code instead; it reads the same way.',
      },
      {
        q: 'Why did it not open the link?',
        a: 'On purpose. A QR code hides where it goes until it is scanned, which is why fake codes are used to send people to lookalike payment and login pages. The scanner shows you the site first, and you decide.',
      },
      {
        q: 'Can it read barcodes too?',
        a: 'No, this page reads QR codes only. Product barcodes such as EAN and UPC are a different kind of code.',
      },
      {
        q: 'It says no QR code was found. What can I try?',
        a: 'Use a sharper image, make sure the whole code is in the picture with its white border, and crop out the rest of the page. A code that is very blurry, cut off or printed with too little contrast may not be readable at all.',
      },
    ],
  },
  article: {
    heading: 'Checking a parking meter QR code before you pay',
    paragraphs: [
      'Picture a car park where every meter has a QR code that says "Scan to pay". It is a convenient idea, and a known trick: someone prints their own codes and sticks them over the real ones. The fake code opens a page that looks like the parking company\'s, takes a card number and keeps it. Phone cameras open links quickly, which is exactly what the trick relies on. This scanner shows the link first and opens nothing.',
      'Say you photograph the code and the page reads https://paypark.com.secure-pay.io/zone/4127. It shows "This goes to secure-pay.io", with the full address next to it, and a warning: the start of the address looks like a site name, but it is only a prefix, and the site is really secure-pay.io. Addresses are read from the right. Everything before the last two parts, here paypark.com, can be chosen freely by whoever owns secure-pay.io, so it proves nothing.',
      'Other warnings cover other tricks. An address with letters from other alphabets is shown in its xn-- form, because a Cyrillic "а" looks exactly like a Latin "a" on screen. An address such as https://www.bank.com@evil.example/ goes to evil.example, and the part before the @ is decoration. A bare IP address, a link shortener that hides the real destination, and a plain http link that is not encrypted are flagged too. A javascript: or data: link is never made clickable at all.',
      'If the site name matches what you expect, you can open it from the button, in a new tab. If it does not, the safer path is the one that does not use the code at all: type the parking company\'s address yourself, or use its app. The same check works for a restaurant menu, a parcel notice in your letterbox, or a code in an email, which is where the photograph or screenshot route is handy.',
      'This tool has limits. Its checks are simple rules about the address itself. It does not look the site up, so it cannot tell you whether a site is honest, and a scam on a plain, well-chosen domain gets no warning. Its idea of the site name uses a short list of country endings, such as .co.uk, rather than the full public suffix list, so a few unusual addresses are named one level too short. It reads QR codes only, one per image. And a camera is only offered where the browser allows it.',
    ],
  },
};

export default copy;
