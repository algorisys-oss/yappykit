import type { ToolCopy } from '../types';

/** Electricity Cost Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Electricity Cost Calculator: Appliance Running Cost | YappyKit',
  seoDescription:
    'Work out what an appliance costs to run per day, month and year from its power in watts, the hours it runs each day and your price per kWh. Runs in your browser.',
  heroTitle: 'Electricity Cost Calculator',
  heroNote:
    'Enter the appliance\'s power in watts, how many hours a day it runs and what you pay per kWh. You see the cost per day, per month and per year, and the energy it uses.',
  content: {
    howItWorks: [
      'Electricity is billed in kilowatt-hours (kWh). One kWh is 1,000 watts running for one hour.',
      'The calculator divides the watts by 1,000, multiplies by the hours a day, and multiplies that by your price per kWh. A 2,000 W heater running 3 hours a day uses 6 kWh. At 0.25 per kWh, that costs 1.50 a day.',
      'A year is 365 days, and a month is a twelfth of a year, so the 2,000 W heater costs 45.63 a month and 547.50 a year. All the sums run in your browser, and nothing you enter is sent anywhere.',
    ],
    steps: [
      'Find the power in watts on the appliance label, the plug or the manual.',
      'Enter how many hours a day it runs.',
      'Enter your price per kWh from your electricity bill.',
      'Read the cost per day, per month, per year and per hour of use.',
    ],
    tips: [
      'If the label shows kW, multiply by 1,000: 1.5 kW is 1,500 W.',
      'For something that runs a few times a week, work out the average hours per day. Three 2-hour sessions a week is about 0.86 hours a day.',
      'A plug-in energy meter measures what a device really uses, which is the best figure for fridges and computers.',
    ],
    faqs: [
      {
        q: 'Where do I find my price per kWh?',
        a: 'On your electricity bill, usually called the unit rate or energy charge. If your bill has a fixed daily charge as well, leave that out: it does not change with how much you use.',
      },
      {
        q: 'Why is my fridge cheaper than the calculator says?',
        a: 'A fridge\'s compressor switches on and off, so it draws its rated power for only part of each hour. Heaters with a thermostat and air conditioners work the same way. A plug-in meter gives the real figure.',
      },
      {
        q: 'What does standby cost?',
        a: 'Enter the standby power and 24 hours. A device that draws 5 W on standby all day uses 43.8 kWh a year. At 0.25 per kWh, that is 10.95 a year.',
      },
      {
        q: 'Does it handle peak and off-peak prices?',
        a: 'No. It uses one price for every hour. If you have time-of-use rates, run it once for each rate with the hours used in that period, and add the results.',
      },
    ],
  },
  article: {
    heading: 'From watts on a label to money on a bill',
    paragraphs: [
      'Every electrical appliance has a power rating in watts, printed on a label or the plug. Your electricity bill charges for kilowatt-hours. Linking the two is simple. Divide the watts by 1,000 to get kilowatts, then multiply by the hours it runs. A 2,000 W fan heater running for 3 hours uses 2 × 3 = 6 kWh. At 0.25 per kWh, that is 1.50 a day.',
      'Small costs add up over a year. That heater, used 3 hours every day, costs 45.63 a month and 547.50 a year. A 150 W television on for 4 hours a day uses 0.6 kWh, which costs 0.15 a day and 54.75 a year. A 10 W LED bulb on for 5 hours a day costs only 4.56 a year. The calculator shows all of these at once, so you can see which devices matter.',
      'Standby power is easy to forget. A device that draws 5 W around the clock uses 0.12 kWh a day and 43.8 kWh a year. At 0.25 per kWh, that is 10.95 a year for doing nothing. Several devices on standby can cost more than a lamp you use every evening. Enter the standby watts and 24 hours to check one.',
      'The rated power is the most a device draws, and many devices draw less most of the time. A fridge compressor switches on and off through the day. A heater with a thermostat stops once the room is warm. A laptop uses much less when it is idle than when it is busy. For these, the calculator gives an upper limit. A plug-in energy meter measures the real use, and you can enter its kWh figure as hours at the rated power.',
      'Your price per kWh is on your bill. It may be called the unit rate. Many bills also have a fixed daily charge, which you pay however much power you use, so leave it out here. If your tariff has different prices at different times of day, work out each period on its own and add them up.',
      'This calculator has limits. It uses one price, one power figure and the same hours every day. A month is a twelfth of a 365-day year, so a 31-day month will cost a little more. It does not include taxes, fixed charges or the cost of the device itself. The currency setting only changes how amounts are shown.',
    ],
  },
};

export default copy;
