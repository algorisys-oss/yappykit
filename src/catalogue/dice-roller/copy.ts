import type { ToolCopy } from '../types';

/** Dice Roller and Coin Flip: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Dice Roller: Roll Any Dice Like 3d6+2, or Flip a Coin | YappyKit',
  seoDescription:
    'Roll any dice in standard notation, such as 3d6+2, d20, d100 or 4d6 drop the lowest, and see every die. Flip a coin too. Fair rolls from your browser.',
  heroTitle: 'Dice Roller',
  heroNote:
    'Type dice such as 3d6+2, or tap a common die, then press Roll. You see every die, the total and the range of possible totals. Flip a coin too.',
  content: {
    howItWorks: [
      'Dice notation reads NdS: N dice with S sides each. 3d6 is three six-sided dice. A number after + or − is added to or taken from the total.',
      'Each die comes from your browser\'s secure random generator. Values that would make some faces more likely than others are thrown away and drawn again, so every face is equally likely.',
      'kh, kl, dh and dl keep or drop dice: 4d6dl1 drops the lowest of four dice, and 2d20kh1 keeps the higher of two, which is advantage in Dungeons & Dragons.',
    ],
    steps: [
      'Type the dice, or tap a common one such as d20.',
      'Check the possible totals shown under the box.',
      'Press Roll, or Enter in the box.',
      'Read the total and each die. Earlier rolls are listed below.',
    ],
    tips: [
      'd% is the same as d100.',
      'Mix dice in one roll: 1d8+1d6+3.',
      'Rolling ability scores? Use 4d6dl1, six times.',
    ],
    faqs: [
      {
        q: 'What does 3d6+2 mean?',
        a: 'Roll three six-sided dice, add them up, then add 2. The total is between 5 and 20, and 12.5 on average.',
      },
      {
        q: 'Is this dice roller fair?',
        a: 'Yes. Each die is drawn from crypto.getRandomValues, the browser\'s secure random source, and values from the uneven top of its range are thrown away. A simpler method that takes a random byte modulo 6 would make 1 to 4 slightly more likely than 5 and 6.',
      },
      {
        q: 'How do I roll with advantage?',
        a: 'Type 2d20kh1: roll two d20 and keep the higher. For disadvantage, type 2d20kl1 to keep the lower.',
      },
    ],
  },
  article: {
    heading: 'Dice notation, and what a fair roll means',
    paragraphs: [
      'Tabletop games write dice in a short code. The letter d stands for a die, the number after it is the number of sides, and the number before it is how many to roll. A d20 is one twenty-sided die, 2d6 is two six-sided dice added together, and 3d8+4 is three eight-sided dice plus 4. The common physical dice have 4, 6, 8, 10, 12 and 20 sides, and d100, also written d%, is usually rolled as two ten-sided dice.',
      'The notation also says which dice count. In 4d6dl1 you roll four dice and drop the lowest, the classic way to roll a character\'s ability scores. In 2d20kh1 you roll two d20 and keep the higher, which Dungeons & Dragons fifth edition calls advantage; 2d20kl1 keeps the lower, which is disadvantage. Dropped dice are shown in brackets, so you can see what was thrown away.',
      'The range under the box comes from the notation, before anything is rolled. 2d6+100 runs from 102 to 112, with an average of 107. Totals near the middle are more common than the extremes: with 2d6, a 7 comes up 6 times in 36, while a 2 or a 12 comes up only once in 36. That is why the sum of several dice feels predictable and a single d20 feels swingy.',
      'A fair roll means every face is equally likely and no roll depends on the last one. The tool draws each die from crypto.getRandomValues. A shortcut such as taking a random byte modulo 6 is slightly unfair, because 256 does not divide evenly by 6: faces 1 to 4 would each come up 43 times in 256 and faces 5 and 6 only 42. The tool throws those uneven values away and draws again, so the odds are exact.',
      'There are limits. One group can have up to 100 dice, a roll up to 500 dice, and a die up to 1,000 sides. It does not do exploding dice, rerolls, success counting or fudge dice. The history keeps the last ten rolls and is cleared when you leave the page. The average is not shown for rolls that keep or drop dice, because it has no simple formula.',
    ],
  },
};

export default copy;
