import type { ToolCopy } from '../types';

/** Calorie Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Calorie Calculator: BMR and Daily Calories (Mifflin-St Jeor) | YappyKit',
  seoDescription:
    'Estimate your resting energy (BMR) and the calories you burn in a day from age, sex, height, weight and activity, with targets to lose or gain weight.',
  heroTitle: 'Calorie Calculator',
  heroNote:
    'Enter your age, sex, height, weight and how active you are. You get an estimate of the energy your body uses at rest and in a typical day, with daily targets for slow weight loss or gain.',
  content: {
    howItWorks: [
      'Resting energy, or basal metabolic rate (BMR), comes from the Mifflin-St Jeor equation: 10 × weight in kg + 6.25 × height in cm - 5 × age, plus 5 for men or minus 161 for women.',
      'The day’s total is the BMR times an activity factor, from 1.2 for little or no exercise to 1.9 for very hard exercise or a physical job. A man of 30, 180 cm and 80 kg has a BMR of 1,780 kcal, and with moderate exercise needs about 2,759 kcal a day.',
      'The targets take 250 or 500 kcal a day off that figure, or add 500. Loss targets never go below the BMR. Your details stay on this page; nothing is sent or stored.',
    ],
    steps: [
      'Choose metric or imperial units.',
      'Pick your sex and enter your age, height and weight.',
      'Choose the activity level that matches a typical week.',
      'Read your BMR, the calories to keep your weight, and the targets to lose or gain.',
    ],
    tips: [
      'Most people overestimate how active they are. If you are unsure between two levels, choose the lower one.',
      'Treat the result as a starting point. Track your weight for two or three weeks and adjust by 100 to 200 kcal if it moves in the wrong direction.',
      'Food labels in some countries show kilojoules. One kcal is 4.184 kJ, and the maintenance figure is shown in both.',
    ],
    faqs: [
      {
        q: 'What is the difference between BMR and daily calories?',
        a: 'BMR is the energy your body uses at complete rest, to breathe, pump blood and keep warm. Daily calories add everything you do on top: walking, work and exercise. For most people the daily figure is 1.2 to 1.9 times the BMR.',
      },
      {
        q: 'How accurate is the Mifflin-St Jeor equation?',
        a: 'It is the equation most dietitians start with, because in studies it came closest to measured resting energy for most adults. It is still an estimate. Two people with the same numbers can differ by a few hundred calories a day.',
      },
      {
        q: 'How fast will I lose weight on the loss target?',
        a: 'A deficit of 500 kcal a day is about 3,500 kcal a week, which is roughly 0.5 kg of body weight, using the common estimate of about 7,700 kcal per kilogram. Real loss is often slower, because the body adapts as you lose weight.',
      },
      {
        q: 'Why does it ask for sex?',
        a: 'The equation has a different constant for men and women, because on average they differ in muscle mass at the same height and weight. It was built on data from adults recorded as male or female.',
      },
    ],
  },
  article: {
    heading: 'Estimating the calories you burn, and how far to trust the number',
    paragraphs: [
      'Your body uses energy all day, even asleep. The energy it needs at complete rest is the basal metabolic rate, or BMR. In 1990, Mark Mifflin, Sachiko St Jeor and colleagues published an equation for it from measurements of about 500 adults. For a man it is 10 × weight in kg + 6.25 × height in cm - 5 × age + 5. For a woman the last step is minus 161 instead of plus 5.',
      'Take a man of 30 who is 180 cm tall and weighs 80 kg. His BMR is 800 + 1,125 - 150 + 5 = 1,780 kcal a day. A woman of 40, 165 cm and 60 kg, has a BMR of 600 + 1,031.25 - 200 - 161 = 1,270 kcal. These are the figures before any movement at all.',
      'To get a full day, the BMR is multiplied by an activity factor. Little or no exercise is 1.2. Light exercise one to three days a week is 1.375. Moderate exercise three to five days is 1.55. Hard exercise six or seven days is 1.725, and very hard exercise or a physical job is 1.9. The man above, exercising moderately, needs about 1,780 × 1.55 = 2,759 kcal a day to keep his weight steady.',
      'The targets follow a common rule of thumb. Eating 500 kcal a day below your needs gives a weekly deficit of 3,500 kcal, which is roughly half a kilogram of body weight. A 250 kcal deficit gives about half that. The calculator never sets a loss target below your BMR, because eating less than your resting needs is hard to sustain and is best done with medical advice.',
      'Treat every figure here as an estimate. Studies that compared the equation with measured energy use found it close for most adults, but some people burn noticeably more or less. Activity factors are rough, and most people pick one that is too high. The best test is your own weight over a few weeks. If it is not moving the way you expect, adjust by 100 to 200 kcal and watch again.',
      'This calculator is for adults aged 18 and over. It is not suitable during pregnancy or breastfeeding, for children, for athletes in heavy training, or for anyone on a medical diet. In those cases a doctor or registered dietitian can give a figure that fits you. Results are rounded to the nearest whole calorie.',
    ],
  },
};

export default copy;
