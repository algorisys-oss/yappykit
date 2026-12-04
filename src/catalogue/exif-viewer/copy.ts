import type { ToolCopy } from '../types';

/** EXIF Viewer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'EXIF Viewer: See a Photo’s Hidden Data and GPS Location | YappyKit',
  seoDescription:
    'See the EXIF data hidden in a photo: GPS location, camera, lens, settings and dates. Read on your device with no upload, and no map service sees the location.',
  heroTitle: 'EXIF Viewer',
  heroNote:
    'Choose a photo to see the data stored inside it: where it was taken, which camera took it, its settings and dates. The photo is read on this device and never uploaded.',
  content: {
    howItWorks: [
      'Cameras and phones write extra fields into every photo, in blocks called EXIF, XMP and IPTC. This tool reads those blocks with the exifr library, in a background worker, and groups what it finds: location, camera, exposure, dates, image and software.',
      'If the photo holds a GPS position, it is shown first, as decimal degrees and as degrees, minutes and seconds, with the altitude when there is one. It is not put on a map, because showing a map would mean sending your location to a map service.',
      'Fields that can identify a place, a device or a person are shown in red. Anything the tool does not have a name for is listed under Other, so nothing readable is hidden.',
    ],
    steps: [
      'Choose a photo, drop it on the page, or paste one.',
      'Read the warning at the top: it says whether the file records where it was taken.',
      'Look through the sections for the camera, the settings and the dates.',
      'To share the photo without this data, press Remove the location and strip it with the metadata remover.',
    ],
    tips: [
      'Most phones store a location in every photo while location access for the camera is on. Check one of your own photos to see whether yours does.',
      'Many social networks strip EXIF when you upload, but messaging apps sending a photo "as a file" and email attachments usually keep it.',
      'A screenshot normally has no EXIF at all. If you need to share a picture without metadata in a hurry, a screenshot of it is a rough fix.',
      'The dates are shown as the camera wrote them. EXIF often stores no time zone, so 14:30 means 14:30 on that camera’s clock.',
    ],
    faqs: [
      {
        q: 'Is my photo uploaded to see the data?',
        a: 'No. The photo is read by JavaScript in this tab, in a background worker. The location is not sent to a map service either; it is shown as numbers only. You can copy the coordinates into a map yourself if you choose to.',
      },
      {
        q: 'How accurate is the GPS location in a photo?',
        a: 'Usually within a few metres outdoors, which is enough to find a house. Indoors, or just after the camera starts, a phone may record a rougher position from Wi-Fi or mobile masts. The numbers are what the phone believed at that moment.',
      },
      {
        q: 'Why does my photo show no metadata?',
        a: 'Some apps strip it when they save or send a picture, screenshots rarely have it, and many editing tools remove it on export. If this tool finds nothing, there is no EXIF, XMP or IPTC block it can read in the file.',
      },
      {
        q: 'Which file types does it read?',
        a: 'JPEG, HEIC, TIFF, PNG, WebP and AVIF, as far as each format carries metadata. HEIC photos from iPhones are read for their data but not shown as a picture, because most browsers cannot draw HEIC.',
      },
      {
        q: 'How do I remove the location from a photo?',
        a: 'Use the metadata remover linked on this page. For a JPEG or PNG, it rewrites the file without the EXIF, XMP and IPTC blocks and copies the pixel data through unchanged, so the picture looks exactly the same. It does not take HEIC, so convert an iPhone photo to JPEG first.',
      },
    ],
  },
  article: {
    heading: 'What one holiday photo says about the person who took it',
    paragraphs: [
      'Take an ordinary photo of the Eiffel Tower, straight off a phone. Opened here, the first thing shown is a red warning and two lines of numbers: 48.85823, 2.29450, and 48°51\'29.6"N 2°17\'40.2"E. Those are the spot the photographer stood on, to within a few metres. The altitude, 35 m above sea level, comes next. If the same phone took a photo at home that morning, that file holds the home address in exactly the same way.',
      'Below the location sits the camera: make and model, and on some phones the lens and a serial number. Then the exposure: 1/250 s at f/2.8, ISO 200, 35 mm. Those settings are harmless and useful if you are learning photography, so they are shown in plain colours. The make, model and serial number are marked in red, because they tie the picture to one particular device, and a serial number can link photos posted under different names.',
      'The dates come next. Taken shows 2024-06-01 14:30:00, which is when the shutter fired by the camera’s own clock. EXIF often stores no time zone, so this tool shows the time exactly as written instead of converting it, which would shift it by however far your zone is from the camera’s. A Modified date later than Taken usually means an app edited and saved the picture afterwards, and the Software field often names that app.',
      'Seeing the data is half the job. If you want to share the photo without its location, the metadata remover linked from the warning rewrites a JPEG or PNG without the EXIF, XMP and IPTC blocks and leaves the pixels alone. Do it before you send the file by email or as a document in a chat app, since those routes usually keep everything. Social networks often strip metadata on upload, but you do not have to trust that they do.',
      'The tool has limits. It reads EXIF, XMP and IPTC, the blocks nearly every camera and phone writes, but not every maker’s private notes, which are skipped as unreadable binary. It does not show the location on a map, on purpose. It cannot tell you whether the data is true: anyone can edit EXIF, so a date or a place in a file is a claim, not proof. And it only reads files; to change or remove the data, use the metadata remover.',
    ],
  },
};

export default copy;
