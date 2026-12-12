import type { ToolCopy } from '../types';

/** Bionic-Style Reading Converter: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Bionic Reading Converter: Bold Word Starts, Free | YappyKit",
  "seoDescription": "Bold the first part of every word so your eye moves faster through text. Copy the result as rich text, HTML or Markdown. Works in your browser.",
  "heroTitle": "Bold-start reading converter",
  "heroNote": "Paste any text and read it with the start of each word in bold. Choose how much is bold, then copy it with the bold kept for email and documents, or as HTML or Markdown.",
  "content": {
    "howItWorks": [
      "Each word gets its first few letters in bold: about half the word at Medium, less at Light and more at Strong. Very short words get one bold letter. Numbers, punctuation and spacing are left as they are, and every character of your text is kept.",
      "The idea is that the bold start gives your eye a fixed point to land on, and your brain completes the word from those letters. Some readers, including many with ADHD, say it helps them keep their place and read faster. Others notice no difference. Try it on a page you know well.",
      "Copy with bold puts formatted text on your clipboard, so it pastes as bold into Gmail, Outlook, Word and Google Docs. Copy HTML gives you the markup with <b> tags for a web page, and Copy Markdown gives **bold** for notes apps and README files.",
      "The conversion happens in your browser as you type. Nothing is uploaded. Bionic Reading® is a trademark of Bionic Reading AG; this converter is an independent tool in the same style, not their product."
    ],
    "steps": [
      "Paste or type your text in the box.",
      "Choose Light, Medium or Strong for how much of each word is bold.",
      "Read it in the preview below.",
      "Copy it with bold, as HTML or as Markdown."
    ],
    "tips": [
      "Start with Medium. Light suits fast readers, Strong suits tired eyes or dense text.",
      "If pasting into an app drops the bold, use Copy Markdown or Copy HTML instead.",
      "It works best on plain prose. Code, tables and lists of numbers gain little from it.",
      "Up to 500,000 characters at a time, enough for a long chapter."
    ],
    "faqs": [
      {
        "q": "What is bionic reading?",
        "a": "It is a way of formatting text with the first part of each word in bold. The bold letters guide the eye, and the brain fills in the rest of the word. Bionic Reading® is a trademark of Bionic Reading AG; this tool makes text in the same style."
      },
      {
        "q": "Does bionic reading really help?",
        "a": "Research so far has not shown a reliable speed gain for most readers. Some people, especially those who find it hard to keep their place, say it feels easier. The quickest way to know is to try it on your own reading."
      },
      {
        "q": "How do I paste the bold text into Word or Gmail?",
        "a": "Press Copy with bold, then paste as usual. The clipboard holds formatted text, so the bold is kept. If an app strips formatting, paste the HTML version or use Markdown where it is supported."
      },
      {
        "q": "Is my text uploaded?",
        "a": "No. The text is converted in your browser and never leaves your device."
      }
    ]
  },
  "article": {
    "heading": "How bold-start reading works, and who it helps",
    "paragraphs": [
      "When we read, the eye does not glide along a line. It jumps from one point to the next, resting briefly on each word, and the brain recognises most words from their shape and first letters. Bold-start formatting makes that first part stand out, so the eye has a clear place to land and less work deciding where the word begins.",
      "The style was popularised by Bionic Reading, a Swiss company whose name is now a registered trademark. Their own method uses rules of its own and is offered through their apps. This converter is an independent tool that follows the same simple idea: a share of each word in bold, at a strength you choose.",
      "The evidence is mixed. Small studies have not found that it makes most people read faster or understand more. Yet many readers, including some with ADHD or dyslexia, say it helps them stay on the line and makes a dense page feel less daunting. Reading is personal, so the honest advice is to try it on something you read every day and see whether it helps you.",
      "Strength matters more than it seems. With too little bold the effect disappears, and with too much the page looks heavy and the contrast that guides the eye is lost. Medium bolds about half of each word, which suits most text. Light works for confident readers on short pieces, and Strong can help with tiring, technical material.",
      "Formatting travels badly between apps, which is why there are three ways to copy. Rich text keeps the bold in email and word processors. HTML is for pasting into a web page or a content management system. Markdown suits notes apps, chat tools that support it and documentation, where the asterisks become bold when the text is shown. Whichever you use, the words themselves are unchanged, so the text can still be searched and read aloud by a screen reader."
    ]
  }
};

export default copy;
