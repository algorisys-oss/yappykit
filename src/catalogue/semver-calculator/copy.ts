import type { ToolCopy } from '../types';

/** SemVer Calculator: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'SemVer Calculator: Parse, Compare, Bump, Check npm Ranges | YappyKit',
  seoDescription:
    'Split a semantic version into its parts, compare two versions, see every npm version bump, and check whether a version is in a ^ or ~ range. In your browser.',
  heroTitle: 'SemVer Calculator',
  heroNote:
    'Type a version to see its parts and every next version. Add a second version to compare, or an npm range such as ^1.4.0 to check it matches.',
  content: {
    howItWorks: [
      'Semantic versioning writes a version as three numbers, MAJOR.MINOR.PATCH, such as 1.4.2. A major bump means a breaking change, a minor bump a new feature, and a patch bump a fix. A version can also carry a pre-release label after a hyphen (1.4.2-beta.3) and build metadata after a plus (+build.7).',
      'The tool parses the version by the rules of semver 2.0.0, compares versions with the spec’s precedence rules, and bumps and checks ranges the way npm does. The range rules are the ones in package.json: ^, ~, 1.x, >=, hyphen ranges and || for "or".',
      'It is written for this page and has no dependencies. Nothing you type is sent anywhere.',
    ],
    steps: [
      'Type a version. Its parts and every possible next version appear straight away.',
      'Set a pre-release name such as beta or rc for the pre- bumps, or clear it for plain numbers.',
      'Type a second version under "Compare with" to see which is higher.',
      'Type an npm range to see what it means as plain comparators and whether your version is in it.',
    ],
    tips: [
      'Numbers are compared as numbers, so 1.10.0 is higher than 1.9.0, even though "1.10" sorts before "1.9" as text.',
      'A pre-release is lower than its release: 2.0.0-rc.1 comes before 2.0.0.',
      'Build metadata never affects order. 1.0.0+a and 1.0.0+b are equal.',
      'A leading v, as in v1.2.3, is accepted and dropped, as npm does. It is not part of the version.',
    ],
    faqs: [
      {
        q: 'What is the difference between ^ and ~?',
        a: 'The caret allows anything that should not break you: ^1.4.0 accepts 1.4.0 up to, but not including, 2.0.0. The tilde allows only patches: ~1.4.0 accepts 1.4.0 up to, but not including, 1.5.0. Below 1.0.0 the caret is stricter, because there every minor bump may break: ^0.4.0 stops before 0.5.0.',
      },
      {
        q: 'Why does 1.5.0-beta.1 not match ^1.4.0?',
        a: 'It is inside the bounds, but npm keeps pre-releases out of ranges unless the range itself names a pre-release of the same major.minor.patch. So ^1.5.0-beta.0 would accept it, while ^1.4.0 will never pull in a beta by surprise. The tool says when this rule is the reason for a No.',
      },
      {
        q: 'Why does the next patch of 1.4.2-beta.3 give 1.4.2?',
        a: 'Because 1.4.2-beta.3 is a pre-release of 1.4.2, and the next patch of it is its own release. npm version patch does the same. The next minor goes to 1.5.0 and the next major to 2.0.0, as usual.',
      },
      {
        q: 'What does <2.0.0-0 mean in "Range means"?',
        a: 'It is npm’s way of writing "below 2.0.0, and below every pre-release of 2.0.0 too". The -0 is the lowest possible pre-release, so 2.0.0-alpha is also kept out.',
      },
    ],
  },
  article: {
    heading: 'Why 1.0.0-beta.11 comes after 1.0.0-beta.2',
    paragraphs: [
      'Version numbers look like decimals, which is the root of most mistakes with them. 1.10.0 is not "one point one zero": it is major 1, minor 10, patch 0. Compared part by part, minor 10 is bigger than minor 9, so 1.10.0 comes after 1.9.0. Sort the same strings as text and 1.10.0 comes first, because the character 1 sorts before 9. Every tool that compares versions has to split them into numbers first, and this one does.',
      'Pre-releases have their own rule, and the semver spec gives a worked list to test it with: 1.0.0-alpha, then 1.0.0-alpha.1, 1.0.0-alpha.beta, 1.0.0-beta, 1.0.0-beta.2, 1.0.0-beta.11, 1.0.0-rc.1, and finally 1.0.0. The label is split at each dot and compared piece by piece. Pieces that are all digits compare as numbers, so beta.11 is after beta.2, not before it. Pieces with letters compare as text, so alpha is before beta and beta is before rc. A number always comes before a word, which puts alpha.1 before alpha.beta. When one label runs out first, the shorter one is lower, so alpha comes before alpha.1. And any pre-release is lower than the release itself. Put those rules together and the spec’s list comes out in exactly that order, as the tests behind this page check.',
      'npm ranges are shorthand for pairs of comparisons. Type ^1.4.0 and "Range means" shows >=1.4.0 <2.0.0-0: at least 1.4.0, and below 2.0.0 and every pre-release of it. ~1.4.0 becomes >=1.4.0 <1.5.0-0. A hyphen range, 1.2.3 - 2.3.4, becomes >=1.2.3 <=2.3.4, and 1.x becomes >=1.0.0 <2.0.0-0. Below 1.0.0 the caret narrows on purpose: ^0.4.0 means >=0.4.0 <0.5.0-0, and ^0.0.3 means only 0.0.3, because the spec treats everything before 1.0.0 as unstable.',
      'The rule that catches people is the one for pre-releases. Take 1.4.2-beta.3 and the range ^1.4.0. By the comparisons alone it fits: it is above 1.4.0 and below 2.0.0. But npm says No, because a pre-release may only match a range that mentions a pre-release with the same three numbers. The idea is that installing ^1.4.0 should never hand you an unfinished beta. Change the range to ^1.4.2-beta.0 and it matches, and so would 1.4.2-beta.7, but 1.4.3-beta.1 still would not. The tool explains this in a note when it is the only reason for a No.',
      'Bumping follows npm version. From 1.4.2-beta.3, the next patch is 1.4.2, because finishing a pre-release is a patch. The next minor is 1.5.0 and the next major 2.0.0. The next pre-release with the name beta is 1.4.2-beta.4. Pre-minor with the name rc gives 1.5.0-rc.0. Build metadata is dropped by every bump, since it describes one particular build.',
      'Some limits. The tool reads strict semver with a leading v or = allowed. It does not do npm’s loose mode, which accepts things like 1.2.3beta. Ranges are checked as npm checks them by default; the note shows the --include-prerelease answer where it differs, but there is no switch for it. Numbers above 9,007,199,254,740,991 in a version are refused, as npm refuses them.',
    ],
  },
};

export default copy;
