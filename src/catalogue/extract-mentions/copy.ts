import type { ToolCopy } from '../types';

/** Extract Mentions: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Extract Mentions: List Every @Handle in a Post Once | YappyKit',
  seoDescription:
    'Paste a post, a thread or an export of comments and get every @mention listed once with a count. Email addresses are skipped; Bluesky and Mastodon handles stay whole.',
  heroTitle: 'Extract Mentions',
  heroNote:
    'Paste any text with @mentions in it. Each handle is listed once, with how often it appears, ready to copy as one line or a column.',
  content: {
    howItWorks: [
      'A mention here is an @ followed by a handle: letters from any script, digits and underscores, with dots and hyphens allowed inside. It needs at least one letter, so "@ 5pm" and "@2" are skipped.',
      'An @ straight after a letter is part of an email address, so ana@mail.com is not a mention. Bluesky handles such as @ana.bsky.social and Mastodon addresses such as @ana@mastodon.social are kept whole.',
      'Handles are not case-sensitive, so @Ana_B and @ana_b are one person. The list keeps the spelling it saw first and counts every use.',
      'Everything runs in your browser as you type. Nothing you paste is uploaded.',
    ],
    steps: [
      'Paste a post, a thread, or a list of comments into the box.',
      'Read how many people were mentioned, and pick the order you want.',
      'Pick One line for a reply or a thank-you post, or A column for a spreadsheet.',
      'Press Copy list, or download the list as a .txt file.',
    ],
    tips: [
      'Paste the comments under a giveaway post to list everyone who tagged a friend, once each.',
      'Sort by Most used first to see who you mention most across a month of posts.',
      'A full stop or comma after a handle is not part of it, so "thanks @bo." gives @bo.',
    ],
    faqs: [
      {
        q: 'Why are email addresses left out?',
        a: 'In ana@mail.com the @ comes straight after a letter, and a mention never does. Leaving those out means a pasted email signature does not fill the list with false handles.',
      },
      {
        q: 'Does it handle Bluesky and Mastodon handles?',
        a: 'Yes. A Bluesky handle is a domain name, such as @ana.bsky.social, and a Mastodon mention can name the server, such as @ana@mastodon.social. Both are kept as one mention.',
      },
      {
        q: 'Does it check that the accounts exist?',
        a: 'No. It finds text shaped like a handle. It does not contact any network, so it cannot tell a real account from a typo or a deleted one.',
      },
      {
        q: 'Is my text uploaded?',
        a: 'No. The search runs in your browser and nothing leaves your device. The page takes up to 500,000 characters at a time.',
      },
    ],
  },
  article: {
    heading: 'Pulling the handles out of a thank-you post',
    paragraphs: [
      'A launch post, a conference recap or a giveaway usually ends up full of @mentions, and sooner or later you need them as a list: to thank people again, to check nobody was missed, or to pick a winner. Copying them by hand is slow and it is easy to skip one. This page lists every mention once, with how many times it appears.',
      'Here is a worked example. Paste "Huge thanks to @ana_b, @MarcoDev and @ana_B for the review! Questions to hello@shop.com or @support. Also on Bluesky: @shop.bsky.social". The tool finds four mentions, each listed once, with five uses in the text. @ana_b appears twice, once as @ana_B, and the list keeps the first spelling. hello@shop.com is not listed, because an @ after a letter marks an email address. The comma after @ana_b and the full stop after @support are not part of the handles. @shop.bsky.social stays whole, because on Bluesky the whole domain is the handle.',
      'The networks each have their own rules for what a handle may contain. X allows up to 15 letters, digits and underscores. Instagram also allows full stops. Bluesky handles are domain names, so they contain dots and sometimes hyphens. Mastodon adds the server after a second @. To work across all of them, the pattern here is the loose union: letters from any script, digits and underscores, with dots and hyphens allowed inside a handle but not at its end, and an optional @server part. It also needs at least one letter, so prices and times such as "@ 5pm" or "@2" are not mistaken for people.',
      'Once you have the list, choose the layout. One line, separated by spaces, pastes straight into a reply. A column gives one handle per line, which pastes into a spreadsheet as one row each, handy for a giveaway draw or a list of people to follow up.',
      'The limits are worth knowing. The tool works on the text you paste, so it cannot see people tagged in a photo, or mentions a network shows as a name rather than as @handle text. It does not contact any network, so it cannot confirm that an account exists, and a typo is listed like any other handle. Because the pattern is loose, a handle that X would cut at 15 characters is listed in full here. Pastes over 500,000 characters are refused so the page stays responsive.',
    ],
  },
};

export default copy;
