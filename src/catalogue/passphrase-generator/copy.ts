import type { ToolCopy } from '../types';

/** Passphrase Generator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Passphrase Generator: Random Words You Can Remember | YappyKit',
  seoDescription:
    'Make a passphrase of random English words for an account or a master password, with its exact strength and offline cracking time. Made on your device.',
  heroTitle: 'Passphrase Generator',
  heroNote:
    'Say what the passphrase will protect and get random words strong enough for it, with the exact strength and how long an offline attack would take. Made on this device; nothing is sent or kept.',
  content: {
    howItWorks: [
      'The words are drawn at random from a list of 1,278 common English words of 3 to 8 letters, using crypto.getRandomValues, the browser\'s secure random source. No word is used twice in one passphrase.',
      'The goal sets the word count. An online account gets 5 words, about 51 bits, far beyond what a guesser can try against a site that limits logins. A master password or encryption key gets 8 words, about 82 bits, enough to hold against an attack on a stolen copy.',
      'The strength is counted exactly for a draw without repeats: the first word has 1,278 choices, the second 1,277, and so on. Capital letters and a digit at the end are not counted, because they follow a pattern any guesser tries.',
    ],
    steps: [
      'Choose what the passphrase will protect: an online account, or a master password or encryption.',
      'Pick what goes between the words: a hyphen, a space, a dot or an underscore.',
      'Turn on capital first letters or a digit at the end only if a sign-up form insists on them.',
      'Copy the passphrase. Press New passphrase until you get one you can picture; that choice costs no strength worth counting.',
    ],
    tips: [
      'Make a picture or a silly sentence from the words in order. Five odd words are easy to remember once they tell a story.',
      'Use a space or a hyphen if you will type it on a phone. A dot or underscore helps where a form rejects spaces.',
      'Choose your own word count if a site caps the length. Each word adds about 10.3 bits.',
      'Never pick the words yourself. People choose words that go together, and a guesser\'s list goes after exactly those.',
    ],
    faqs: [
      {
        q: 'How many words should a passphrase have?',
        a: 'Five random words, about 51 bits, is plenty for an account on a site that limits login attempts. For a password manager, disk encryption or anything that could be attacked offline, use eight, about 82 bits.',
      },
      {
        q: 'Is a passphrase stronger than a random password?',
        a: 'Per character, no. Per thing you have to remember, yes. Eight words carry about as much strength as a 13-character random password of every kind, and are far easier to remember and type.',
      },
      {
        q: 'Does an attacker who knows the word list find it faster?',
        a: 'No. The strength shown already assumes the attacker has the list and knows how many words you used. All the strength comes from the random choice, which is why it can be counted exactly.',
      },
      {
        q: 'Is the passphrase sent or stored anywhere?',
        a: 'No. The words are drawn in this page with your browser\'s secure random generator. Nothing is sent to YappyKit or anyone else, and nothing is kept after you close the tab.',
      },
    ],
  },
  article: {
    heading: 'Why a few random words make a strong password, and how many you need',
    paragraphs: [
      'A passphrase is a password made of whole words, such as maple-orbit-ember-copper-tidal. It looks weak because the words are ordinary, but its strength does not come from the words. It comes from the random choice of them. This page draws each word from a list of 1,278, so the first word is one of 1,278 possibilities, the second one of 1,277, and so on. Five words give about 3.4 thousand million million possible passphrases, which is about 51 bits. An attacker who knows the list, the separator and the word count still has to work through that many.',
      'Bits are the honest way to compare passwords of any kind. Each bit doubles the number of guesses. A random password of every kind of character carries about 6.3 bits a character; a word from this list carries about 10.3. So eight words, about 82 bits, match a random password of 13 characters, and the words are much easier to remember. You can make the words into a picture or a short absurd story, which is something no one can do with k7#Rq2!vZm9@L.',
      'How many words you need depends on how the passphrase can be attacked. A website that limits login attempts lets an attacker try a few thousand at most, so 50 bits is far beyond reach. That is the account goal: five words. A password manager\'s master password, a disk encryption key or an encrypted backup can be copied and attacked offline at full speed, with no limit. For those the goal is 80 bits: eight words. The page also states the cracking time at a trillion guesses a second, a deliberately pessimistic rate, so the figure errs on the safe side.',
      'The count only holds if the choice is random. People who pick their own words choose ones that belong together, such as song lyrics, place names or a favourite phrase, and attackers build their lists from exactly those. Here each word is drawn with crypto.getRandomValues, the same secure source the browser uses for encryption keys, and no word is used twice. Pressing New passphrase until you like one does reduce the randomness slightly, but by far less than one bit unless you reject hundreds.',
      'Capital letters and a digit at the end are offered because some sign-up forms demand them. They are not added to the strength shown, because they follow a pattern every attacker tries: first letter capital, one digit at the end. If a form insists, turn them on; if not, leave them off and keep the passphrase easier to type.',
      'Everything runs in this page. The words are not sent to YappyKit or to anyone, and nothing is stored. Keep the passphrase in your head for the one or two secrets that must live there, such as your password manager and your computer login, and let the manager hold random passwords for everything else.',
    ],
  },
};

export default copy;
