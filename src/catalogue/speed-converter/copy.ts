import type { ToolCopy } from '../types';

/** Speed Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Speed Converter: km/h, mph, m/s, Knots and ft/s | YappyKit',
  seoDescription:
    'Type a speed once and see it in kilometres per hour, miles per hour, metres per second, feet per second and knots, each with its own Copy button.',
  heroTitle: 'Speed Converter',
  heroNote:
    'Type a speed, such as 100 km/h or 60 mph, and see it in every unit at once. The answers update as you type.',
  content: {
    howItWorks: [
      'Every unit is stored as its exact size in metres per second. A mile per hour is 1,609.344 metres in 3,600 seconds, and a knot is 1,852 metres in 3,600 seconds.',
      'You can type the unit after the number: 60 mph, 100 kph, 100 km/h and 10 m/s all work. A bare number uses the unit picked in the list.',
      'Results show up to 10 significant digits. Everything runs on this page.',
    ],
    steps: [
      'Type a speed in the Value box, such as 100 or 100 km/h.',
      'If you typed only a number, pick its unit in the From unit list.',
      'Read the speed in every unit below.',
      'Press Copy beside any result, or Copy all results.',
    ],
    tips: [
      'To go from metres per second to kilometres per hour, multiply by 3.6. 10 m/s is 36 km/h.',
      'A quick guess from km/h to mph is to multiply by 0.6 or by 5/8. 100 km/h is about 62 mph.',
      'For a running pace such as 5:00 per kilometre, use the pace calculator, which works in minutes per distance.',
    ],
    faqs: [
      {
        q: 'How do I convert km/h to mph?',
        a: 'Divide by 1.609344. So 100 km/h is 62.14 mph and 50 km/h is 31.07 mph. To go back, multiply by 1.609344.',
      },
      {
        q: 'What is a knot?',
        a: 'A knot is one nautical mile per hour, which is 1,852 metres per hour, or 1.852 km/h. Ships and aircraft use it, and so do wind forecasts at sea.',
      },
      {
        q: 'Why are some speeds given in metres per second?',
        a: 'Metres per second is the SI unit of speed, so science, engineering and weather data use it. Wind speed in many forecasts is given in m/s.',
      },
      {
        q: 'Does it convert Mach numbers?',
        a: 'No. Mach is a speed divided by the speed of sound, and the speed of sound changes with air temperature, from about 1,225 km/h at sea level on a mild day to about 1,062 km/h high up where jets fly. A single factor would be wrong.',
      },
    ],
  },
  article: {
    heading: 'One speed in every unit, from road signs to wind charts',
    paragraphs: [
      'A speed is a distance divided by a time, so each speed unit comes from a length unit and a time unit. A kilometre per hour is 1,000 metres in 3,600 seconds, which is 0.2778 metres per second. A mile per hour is 1,609.344 metres in 3,600 seconds, which is 0.44704 metres per second exactly. A knot is a nautical mile, 1,852 metres, in an hour. Because each of these has an exact value in metres per second, the converter stores every unit that way and converts in one step.',
      'Here is a worked example for driving. A motorway limit of 100 km/h is 100 divided by 1.609344 miles per hour, which is 62.13711922 mph. Type 100 km/h into the page and read 62.14 mph, 27.78 m/s, 91.13 ft/s and 54 knots together. For a US limit of 65 mph, type 65 mph and read 104.6 km/h.',
      'Weather and sport use their own units. Wind at sea is given in knots, and on land in km/h, mph or m/s, depending on the country. A sprinter who runs 100 m in 10 seconds averages 10 m/s, which is 36 km/h or 22.37 mph. Feet per second turns up in ballistics and some engineering work.',
      'Two kinds of number are easy to confuse with speed. A running pace such as 5:00 per kilometre is time per distance, the upside down of speed, so it has its own pace calculator. A Mach number is a ratio to the speed of sound, which depends on temperature, so it has no fixed conversion to km/h.',
      'The tool has limits. It covers km/h, mph, m/s, ft/s and knots, and not Mach, the speed of light or pace. It converts one speed at a time and works out no travel time; divide a distance by the speed for that. Results are rounded to 10 significant digits.',
    ],
  },
};

export default copy;
