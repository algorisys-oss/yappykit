import type { ToolCopy } from '../types';

/** BMI Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'BMI Calculator: Metric and Imperial, With Its Limits | YappyKit',
  seoDescription:
    'Work out your body mass index from height and weight in cm and kg or feet, inches and pounds. See the WHO adult category and the weight range for your height.',
  heroTitle: 'BMI Calculator',
  heroNote:
    'Enter your height and weight, in metric or imperial units, to see your BMI, its WHO adult category and the weight range that gives a BMI of 18.5 to 24.9 at your height.',
  content: {
    howItWorks: [
      'BMI is weight in kilograms divided by height in metres squared. At 175 cm and 70 kg, that is 70 / (1.75 × 1.75) = 22.9.',
      'The result is placed in the World Health Organization bands for adults: under 18.5 is underweight, 18.5 to 24.9 is a healthy weight, 25 to 29.9 is overweight, and 30 or more is obesity.',
      'Feet, inches and pounds are turned into centimetres and kilograms first. Your height and weight stay on this page; nothing is sent or stored.',
    ],
    steps: [
      'Choose metric or imperial units.',
      'Enter your height and your weight.',
      'Read your BMI, its category and the weight range for your height.',
      'Read the note under the results on what BMI cannot tell you.',
    ],
    tips: [
      'Weigh yourself at the same time of day for a fair comparison over weeks. Weight can swing by a kilogram or more within a day.',
      'A tape measure round the waist adds what BMI misses. Fat around the middle carries more health risk than the same weight elsewhere.',
      'For children and teenagers, use a BMI-for-age chart from a health service. The adult bands do not apply.',
    ],
    faqs: [
      {
        q: 'How is BMI calculated?',
        a: 'Divide your weight in kilograms by your height in metres, squared. In imperial units, it is 703 × pounds / inches squared, which gives the same number.',
      },
      {
        q: 'What does BMI not tell me?',
        a: 'It cannot tell muscle from fat, so a muscular athlete can read as overweight. It says nothing about where fat sits, how fit you are, or your blood pressure and blood sugar. It is a quick screening number, not a diagnosis.',
      },
      {
        q: 'Do the bands apply to everyone?',
        a: 'No. They are for adults. Children are measured against charts for their age and sex. Some health bodies use lower cut-offs for people of Asian descent, because health risks start to rise at a lower BMI. BMI is also not meaningful during pregnancy.',
      },
      {
        q: 'Is a BMI of 25 unhealthy?',
        a: 'Not on its own. It is the start of the overweight band, where risks of some conditions begin to rise across a population. For one person, a doctor will look at waist size, fitness, blood tests and family history too.',
      },
    ],
  },
  article: {
    heading: 'What a BMI number tells you, and what it does not',
    paragraphs: [
      'Body mass index was devised in the 1830s by the Belgian statistician Adolphe Quetelet, as a way to describe the build of a population. It is weight in kilograms divided by height in metres squared. Someone 175 cm tall who weighs 70 kg has a BMI of 70 / 3.0625 = 22.9. In imperial units, 5 feet 9 inches and 154 pounds gives nearly the same figure, because 154 pounds is about 69.9 kg and 5 feet 9 inches is 175.3 cm.',
      'The World Health Organization sorts adults into four bands. Below 18.5 is underweight. From 18.5 to 24.9 is a healthy weight. From 25 to 29.9 is overweight, and 30 or more is obesity. At 175 cm, the healthy band runs from about 56.7 kg to 76.3 kg. The calculator shows that range for your height, and how far outside it you are if you are.',
      'BMI is popular because it needs only a scale and a tape measure, and across large groups it tracks body fat and health risk reasonably well. For one person it can mislead. It cannot tell muscle from fat, so a rugby player with little body fat can read as obese. An older adult who has lost muscle can read as healthy while carrying a lot of fat. It also ignores where fat sits, and fat around the waist is linked with more risk than fat on the hips.',
      'The cut-offs are not the same for everyone. Studies have found that health risks such as type 2 diabetes start at lower BMI values in many Asian populations, and a WHO expert group suggested extra action points at 23 and 27.5 for them. Some national health services use those lower values. The bands here are the standard WHO ones.',
      'BMI does not apply to children and teenagers, whose healthy weight changes as they grow. They are read against BMI-for-age percentile charts instead. It is not meaningful during pregnancy, and it is less useful for people with conditions that change body composition.',
      'Use the number as a starting point. If it falls outside the healthy band, or if it does not match how you feel, a doctor can add waist size, blood pressure, blood tests and fitness to the picture. This calculator gives a screening number for adults only, rounded to one decimal place, and it is not medical advice.',
    ],
  },
};

export default copy;
