import type { ToolCopy } from '../types';

/** Random Picker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Random Picker: Pick a Winner or Shuffle a List Fairly | YappyKit',
  seoDescription:
    'Paste a list of names or options and pick one or more at random, or shuffle the whole list. Fair, secure picks made in your browser; the list is never uploaded.',
  heroTitle: 'Random Picker',
  heroNote:
    'Paste names, entries or options, one per line, and pick one or several at random. Ask for the whole list to shuffle it into a random order.',
  content: {
    howItWorks: [
      'The list is split into entries, one per line, or at commas when everything is on one line. Blank lines and spaces at the ends are dropped.',
      'Picks are drawn without putting them back, using a partial Fisher-Yates shuffle and your browser\'s secure random generator. Every entry has the same chance, and none can be picked twice.',
      'Repeated entries can be counted once, so a name pasted twice does not get two chances. Switch that off if repeats are meant to be extra tickets.',
    ],
    steps: [
      'Paste or type the entries, one per line.',
      'Type how many to pick.',
      'Read the picks, in the order they were drawn.',
      'Press Pick again for a new draw, or copy or download the result.',
    ],
    tips: [
      'For a giveaway with first, second and third prizes, pick 3: the order shown is the order drawn.',
      'Ask for as many picks as there are entries to shuffle the whole list, for a speaking order or a rota.',
      'Leave "Count repeated entries once" on when people may have entered twice by mistake.',
    ],
    faqs: [
      {
        q: 'Is the picker fair?',
        a: 'Yes. Each pick uses crypto.getRandomValues, and the draw is a Fisher-Yates shuffle, the standard method in which every order of the list is equally likely.',
      },
      {
        q: 'Can one entry win twice?',
        a: 'No. Once an entry is picked it is set aside, like a ticket taken out of a hat. To let an entry count more than once, list it more than once and switch off "Count repeated entries once".',
      },
      {
        q: 'Is my list uploaded anywhere?',
        a: 'No. The picking happens on your device, and the list stays in this page. Nothing is stored after you leave.',
      },
    ],
  },
  article: {
    heading: 'Picking winners fairly from a list',
    paragraphs: [
      'Picking from a list sounds simple, but two common methods are unfair in small ways. Picking a random position and then picking again from the full list can choose the same entry twice. Sorting the list with a random comparison, a well-known shortcut in code, gives some orders more often than others. This tool uses neither. It uses a Fisher-Yates shuffle, which treats the list like tickets in a hat.',
      'The shuffle works one pick at a time. For the first pick, every entry is a candidate, and one is drawn at random. It moves to the front and is set aside. For the second pick, only the remaining entries are candidates. With eight names and three prizes, the first prize is drawn from eight, the second from seven and the third from six. Each name has the same three-in-eight chance of winning something.',
      'Repeated entries need a decision. If a sign-up sheet has the same name twice because someone pressed Submit twice, that person should not get double the chance. The "Count repeated entries once" switch, on by default, treats Ana and ana as one entry. If the rules give some people extra tickets, list their names more than once and switch it off, so each copy counts.',
      'For a public draw, settle the rules before you press anything. Write down the number of winners, paste the final list, and pick once with others watching or with the screen recorded. Then keep the result. Pressing Pick again until a favourite wins is the one thing that makes a fair picker unfair.',
      'The picker has limits. It takes up to 10,000 entries. It splits at commas only when the whole list is on one line, so an entry such as "Smith, Ana" must sit on its own line. It ignores case when it removes repeats, but not spaces inside an entry or spelling differences. It does not split people into teams or keep a record of past draws.',
    ],
  },
};

export default copy;
