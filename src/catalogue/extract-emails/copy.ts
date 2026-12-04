import type { ToolCopy } from '../types';

/** Extract Emails: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Extract Email Addresses from Text, One per Line | YappyKit',
  seoDescription:
    'Paste an email thread, a web page or a spreadsheet column and get every email address in it, one per line, with repeats removed. Runs in your browser.',
  heroTitle: 'Extract Emails',
  heroNote:
    'Paste any text. Every email address in it is listed one per line, each once, ready to copy into a mail client or a sheet.',
  content: {
    howItWorks: [
      'The tool looks for text shaped like an email address: a name made of letters, digits and the marks . _ % + -, then an @, then a domain that ends in a dot and at least two letters.',
      'Repeats are left out unless you switch that off. Two addresses that differ only in capital letters, such as Ana@Example.com and ana@example.com, count as the same address, and the first spelling is kept.',
      'The scan runs in a background worker inside your browser. Nothing you paste is uploaded, and a very large paste cannot freeze the page.',
    ],
    steps: [
      'Paste the text into the box: a thread, a page you copied, a CSV column or a log.',
      'Read the count above the result to see how many addresses were found and how many repeats were left out.',
      'Press Copy list, or download the list as a .txt file.',
      'Untick "List each one once" if you need every occurrence, for example to count how often one person wrote.',
    ],
    tips: [
      'Copying a whole web page with Ctrl+A and Ctrl+C usually catches addresses in footers and contact blocks too.',
      'Trailing full stops and commas are not part of the result, so an address at the end of a sentence comes out clean.',
      'Paste the list into a spreadsheet and each address lands in its own row.',
    ],
    faqs: [
      {
        q: 'Does it check that the addresses are real?',
        a: 'No. It finds text that looks like an address. Whether the mailbox exists can only be learned by the mail server that hosts it, and asking would mean sending your list somewhere. Nothing here leaves your device.',
      },
      {
        q: 'Why is "ana at example dot com" not found?',
        a: 'People write addresses that way so that tools like this one cannot read them. The tool only finds addresses written with a real @ and a real dot.',
      },
      {
        q: 'Is my text uploaded anywhere?',
        a: 'No. The page reads your text in your browser, in a background worker. You can turn off your network after the page loads and it still works.',
      },
      {
        q: 'Which spelling is kept when the same address appears twice?',
        a: 'The first one in the text. Mail servers treat the domain without regard to case, and almost every server treats the name part the same way, so the two spellings reach the same inbox.',
      },
    ],
  },
  article: {
    heading: 'Pulling a contact list out of a long email thread',
    paragraphs: [
      'Say you organised a meeting by email and the thread now has 40 replies. People added colleagues along the way, some wrote from personal accounts, and one person signed with a second address. You want one clean list to put in the invite. Copy the whole thread from your mail client, paste it into the box above, and the list appears as you paste.',
      'Here is a small version of that. The text "Write to Ana@Example.com or ana@example.com, cc bob@mail.co.uk." holds three addresses but only two people. The tool shows "2 email addresses found, each listed once (3 in the text, 1 repeat left out)" and lists Ana@Example.com and bob@mail.co.uk. The full stop after the last address is not included, because a domain cannot end with a dot.',
      'The count is worth reading before you copy. If you expected 40 people and the tool found 38, two addresses were probably written in a way it cannot read, such as inside an image or spelled out with words. If it found 45, the thread may quote automatic addresses like noreply@ senders, which you can delete from the list by hand. Untick "List each one once" when you want every occurrence instead, for example to see which address appears most in a log.',
      'The pattern is broad on purpose. It accepts plus addressing such as ana+news@example.com, subdomains such as mail.co.uk, and digits and hyphens in the domain. It insists on a dot and at least two letters at the end, which leaves out local names such as admin@localhost that are rarely what you want from a thread.',
      'There are limits. The tool does not check that an address exists or will accept mail. It does not read addresses with letters outside the Latin alphabet, which some countries allow, or quoted names with spaces, which the standard allows and almost nobody uses. It cannot see text inside images or attachments. And because it matches a shape, a string such as file@2x.png in a web page can slip in, so glance down the list before you send anything to it.',
    ],
  },
};

export default copy;
