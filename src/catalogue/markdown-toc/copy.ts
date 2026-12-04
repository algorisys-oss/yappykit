import type { ToolCopy } from '../types';

/** Markdown Table of Contents: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'Markdown Table of Contents Generator with GitHub Anchors | YappyKit',
  seoDescription:
    'Paste a README or any Markdown document and get a linked table of contents, nested by heading level, with the anchors GitHub and GitLab use. Nothing is uploaded.',
  heroTitle: 'Markdown Table of Contents',
  heroNote:
    'Paste your Markdown and get a nested list of links to its headings, ready to paste at the top of the document.',
  content: {
    howItWorks: [
      'The document is read by marked, the same parser the Markdown preview uses, so a # inside a code block is not mistaken for a heading and an underlined heading is found.',
      'Each heading becomes a link to its anchor, made the way GitHub makes them: lower case, punctuation dropped, spaces turned into hyphens, and -1, -2 added when a heading text repeats.',
      'You choose how deep the list goes, not which heading levels. If the document has one # title, the title is left out and the list starts at its sections. The work runs in a background worker, so nothing leaves your browser.',
    ],
    steps: [
      'Paste your Markdown document.',
      'Choose how deep the contents go: sections only, sections with subsections, or every heading.',
      'Choose bullets or numbers.',
      'Copy the table of contents and paste it near the top of your document.',
    ],
    tips: [
      'Paste the list after the title and the opening paragraph, where readers expect it.',
      'If you rename a heading later, its anchor changes too. Generate the list again so no link points at the old name.',
      'Two headings with the same text get different anchors, such as #setup and #setup-1, in the order they appear.',
      'Numbered contents read well for a manual or a long guide; bullets suit a README.',
    ],
    faqs: [
      {
        q: 'Will the links work on GitHub?',
        a: 'Yes, for ordinary headings. The anchors follow GitHub\'s rule: lower case, punctuation removed except hyphens and underscores, each space replaced by a hyphen, and a number added to repeats. GitLab and most static site generators use the same rule. A site with its own anchor scheme may differ.',
      },
      {
        q: 'Why is my main title missing from the list?',
        a: 'A document with exactly one # heading is treated as having a title, and a table of contents usually lists what is under the title, not the title itself. If your document has several # headings, they are listed as the top level.',
      },
      {
        q: 'Are headings inside code blocks included?',
        a: 'No. A line starting with # inside a fenced or indented code block is code, not a heading, and the parser knows the difference. Headings inside quotes and list items are included, because renderers give them anchors too.',
      },
      {
        q: 'Is my document uploaded?',
        a: 'No. It is read in your browser, in a background worker with a 3-second limit, and the list is made on this page.',
      },
    ],
  },
  article: {
    heading: 'Adding contents to a README that has grown',
    paragraphs: [
      'READMEs start short and then grow. Once a file has an install section, a usage section, configuration, troubleshooting and a changelog, readers stop scrolling and start searching. A table of contents at the top lets them jump straight to the part they need, and on GitHub each entry is a working link.',
      'Here is a typical outline: "# Tidy", then "## Install", "### With npm", "### With Homebrew", "## Usage", "## Configuration" and "## FAQ". The single # line is the project name, so it is left out. With With subsections chosen and bullets, the result is "- [Install](#install)", then two indented entries "- [With npm](#with-npm)" and "- [With Homebrew](#with-homebrew)", then "- [Usage](#usage)", "- [Configuration](#configuration)" and "- [FAQ](#faq)". Choose Sections and the two indented lines disappear.',
      'The anchors are where hand-written contents usually go wrong. "## What\'s new?" becomes #whats-new, because the apostrophe and question mark are dropped. "## API v2.0" becomes #api-v20, with the full stop gone. A heading with an emoji in it loses the emoji. If two sections are both called "## Example", the second one\'s anchor is #example-1. Working these out by hand is tedious; here they are made by the same rule GitHub applies.',
      'Paste the list just under the title and the one-line description, and leave a blank line before and after it. Some people put a "## Contents" heading above it. If you do, that heading will appear in the list the next time you generate it; delete that line, or leave it, since a link to the contents is harmless.',
      'There are limits. The list is a snapshot: rename a heading and the matching link breaks until you generate the list again. Sites that make anchors their own way, such as some documentation generators and wikis, may not match GitHub\'s rule, so test one link there. Headings written in raw HTML, such as <h2>Notes</h2>, are not listed. And documents over one million characters are refused.',
    ],
  },
};

export default copy;
