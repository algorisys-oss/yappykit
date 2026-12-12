import type { ToolCopy } from '../types';

/** Typing Test: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Typing Test: Check Your WPM and Accuracy Online | YappyKit",
  "seoDescription": "Find your typing speed in words per minute and your accuracy, over 15 seconds to 2 minutes of common words. Mistakes are marked as you type. Free, no sign-up.",
  "heroTitle": "Typing test",
  "heroNote": "Choose a length and start typing the words. The clock starts on your first letter, mistakes are marked as you go, and you get your words per minute and accuracy at the end.",
  "content": {
    "howItWorks": [
      "The test uses common English words in a random order, so it measures your typing rather than your spelling. The timer starts when you type the first letter and stops when the time runs out.",
      "Your speed is counted the standard way: every five characters, including spaces, count as one word. Net speed counts only the characters you typed correctly, so mistakes lower it. Raw speed, counting everything, is shown too.",
      "Accuracy is the share of the characters you typed that were right. Each wrong letter is marked in red as you type. You can go back and fix it with Backspace, which costs time but restores accuracy, just as in real typing.",
      "Pasting is turned off, and new words are chosen every time you start again."
    ],
    "steps": [
      "Choose 15 seconds, 30 seconds, 1 minute or 2 minutes.",
      "Click the typing box and start typing the words shown.",
      "Keep going until the timer reaches zero.",
      "Read your speed and accuracy, then try again with new words."
    ],
    "tips": [
      "Accuracy first. Speed comes with practice, but habits of errors are hard to lose.",
      "Keep your eyes on the words, not your hands.",
      "One minute is the usual length for comparing scores. Fifteen seconds measures a burst.",
      "The live speed early in a test swings a lot. Judge by the final result."
    ],
    "faqs": [
      {
        "q": "What is a good typing speed?",
        "a": "The average adult types about 40 words per minute. 60 to 70 is good for office work, and 80 or more is fast. Professional typists often exceed 100."
      },
      {
        "q": "How is words per minute calculated?",
        "a": "Every five characters, including spaces, count as one word. Net words per minute is the correct characters divided by five, divided by the minutes taken. Raw speed counts all characters, mistakes included."
      },
      {
        "q": "Do mistakes lower my score?",
        "a": "Yes. Wrong characters are left out of net speed and lower your accuracy. Fixing a mistake with Backspace restores accuracy for that letter, but the time spent is still counted."
      },
      {
        "q": "Is anything saved?",
        "a": "No. Your results stay on the page until you leave it."
      }
    ]
  },
  "article": {
    "heading": "Words per minute, accuracy, and how to get faster",
    "paragraphs": [
      "Typing speed is measured in words per minute, but a word here is not a word in the dictionary sense. To make scores comparable across texts with long and short words, a standard word is five characters, spaces and punctuation included. Typing 300 characters in a minute is 60 words per minute, whatever the words were.",
      "There are two common versions of the number. Gross or raw speed counts every character typed. Net speed counts only the correct ones, so it rewards accuracy. Some tests subtract a penalty per uncorrected error instead. This test reports net speed from correct characters as the main figure, and raw speed beside it, so you can see how much your mistakes cost.",
      "Most adults type somewhere around 35 to 45 words per minute. Office roles that involve a lot of writing often expect 50 to 60, and fast typists reach 80 to 100. Speed alone is not the whole picture: at 95% accuracy, one character in twenty is wrong, which means a correction in most sentences.",
      "Getting faster is mostly about habits. Touch typing, using all ten fingers without looking at the keyboard, removes the time spent searching for keys. Practising accuracy at a comfortable pace builds the finger memory that speed later relies on. Short daily sessions work better than long occasional ones.",
      "Common words make a fair test because they keep spelling out of it, and random order stops you predicting the next phrase. Real writing includes capitals, punctuation and numbers, which slow most people down, so your speed on an email may be lower than here. Comparing your own scores over time is the most useful measure. A good routine is one test at the start of a practice session and one at the end, at the same length each time, so the numbers are directly comparable. Note your accuracy as well as your speed: if speed rises while accuracy falls, slow down a little."
    ]
  }
};

export default copy;
