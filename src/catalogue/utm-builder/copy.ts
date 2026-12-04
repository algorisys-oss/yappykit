import type { ToolCopy } from '../types';

/** UTM Builder: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'UTM Builder: Campaign URL Builder and Reader | YappyKit',
  seoDescription:
    'Build campaign links with utm_source, utm_medium, utm_campaign, utm_term and utm_content, or paste a tagged link to read its UTM tags back. In your browser.',
  heroTitle: 'UTM Builder',
  heroNote:
    'Paste the page you are linking to and say where the link will go. The tagged campaign URL updates as you type. Switch to "Read a link" to take a tagged URL apart.',
  content: {
    howItWorks: [
      'UTM tags are query parameters that tell analytics tools where a visit came from. Google Analytics, Matomo, Plausible and most others read them.',
      'The builder adds utm_source, utm_medium, utm_campaign and, if you fill them in, utm_term and utm_content. Spaces are written as %20. Any utm_ tags the link already had are replaced; every other parameter and the #fragment stay exactly as they were.',
      'It warns when the source, medium or campaign is missing, and when a value has capital letters, because analytics tools count "Facebook" and "facebook" as two sources. Nothing you type leaves your device.',
    ],
    steps: [
      'Paste the address of the page the link should open.',
      'Fill in the source, medium and campaign name. Add a term or content value if you need them.',
      'Read any warnings, then press Copy next to the campaign URL.',
      'To check a link someone sent you, choose "Read a link" and paste it.',
    ],
    tips: [
      'Agree on lowercase names and keep a list. "email", "Email" and "e-mail" end up as three rows in your reports.',
      'Do not put UTM tags on links inside your own site. They overwrite where the visitor really came from.',
      'Google Ads auto-tagging already tells Google Analytics where its clicks came from, so those ads usually do not need UTM tags.',
    ],
    faqs: [
      {
        q: 'What do the five UTM parameters mean?',
        a: 'utm_source is who sent the visit, such as google or newsletter. utm_medium is the kind of traffic, such as cpc, email or social. utm_campaign is the promotion. utm_term is the paid search keyword. utm_content tells apart two links in the same ad or email.',
      },
      {
        q: 'Which UTM parameters are required?',
        a: 'Source, medium and campaign are the three every tagged link should carry. Without utm_source the visit is not credited to the campaign, and without utm_medium the medium shows as "(not set)". Term and content are optional.',
      },
      {
        q: 'Are UTM tags case sensitive?',
        a: 'Yes. Google Analytics treats "Newsletter" and "newsletter" as two different sources. The builder warns about capital letters so you can keep names consistent.',
      },
      {
        q: 'What happens to a link that already has UTM tags?',
        a: 'The builder removes the old utm_ tags and adds the new ones, so a visit is never credited to an old campaign by mistake. Other parameters, such as a product id, are kept as they were.',
      },
    ],
  },
  article: {
    heading: 'How UTM tags work, with a worked example',
    paragraphs: [
      'UTM stands for Urchin Tracking Module. Urchin was a web analytics company that Google bought in 2005, and its tagging scheme became the standard way to label campaign links. A UTM tag is an ordinary query parameter whose name starts with utm_. The page you link to ignores it, but the analytics script on that page reads it and records where the visit came from.',
      'Here is a worked example. A shop is sending its spring newsletter and links to https://example.com/shoes. It sets the source to newsletter, the medium to email and the campaign to spring_sale. The builder writes https://example.com/shoes?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale. If the email has two links to the same page, one in the header and one in the footer, the shop can set utm_content to header and footer to see which one people clicked.',
      'Consistency matters more than the exact names. Analytics tools match tag values exactly, so "Email", "email" and "e-mail" become three mediums, and the newsletter traffic is split across three rows. Pick lowercase names, write them down and reuse them. Google Analytics also groups traffic into default channels partly by medium, so standard values such as email, cpc and social land in the channel you expect.',
      'The reader works the other way. Paste a tagged link and it lists each utm_ tag with its value decoded, so %20 and + show as spaces, and it gives the link without the tags. That is handy for checking a link before it goes out, or for sharing a clean link. The URL Cleaner goes further and also strips other trackers such as fbclid and gclid.',
      'The limits are plain. The builder writes the link; it cannot check that the page exists or that your analytics is set up to read the tags. It replaces all old utm_ tags on the link, including ones you did not fill in. The extra GA4 tags such as utm_id are read back but not offered in the builder. Tags are visible to anyone who sees the link, so do not put private information in them.',
    ],
  },
};

export default copy;
