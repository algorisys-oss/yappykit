import type { ToolCopy } from '../types';

/** Bcrypt Generator & Checker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Bcrypt Generator & Checker: Hash and Verify Online | YappyKit",
  "seoDescription": "Make a bcrypt hash of a password at the cost you choose, or check a password against a bcrypt hash. Runs in your browser; the password is never sent anywhere.",
  "heroTitle": "Bcrypt generator and checker",
  "heroNote": "Hash a password with bcrypt, or check whether a password matches a bcrypt hash. Everything runs in your browser, and the page shows how long the hash took on your device.",
  "content": {
    "howItWorks": [
      "Bcrypt is a password hashing method built to be slow, so an attacker who steals a database of hashes cannot try billions of guesses a second. Each hash includes a random salt, so the same password hashed twice gives two different hashes that both check.",
      "The cost sets how slow it is. Each step up doubles the work: cost 12 takes four times as long as cost 10. The page reports how long your hash took here, which is a guide to how long a login would take on a similar server.",
      "To check a password, paste the hash and type the password. The page reads the version, cost and salt from the hash and reports a match or no match. It accepts the $2a$, $2b$ and $2y$ forms used by PHP, Node, Python, Ruby and others.",
      "Hashing runs in a background worker using the bcryptjs library, and the password never leaves your device."
    ],
    "steps": [
      "Type the password to hash.",
      "Choose a cost. 12 suits most applications today.",
      "Press Hash it and copy the result.",
      "To verify, paste a hash below, type a password and press Check."
    ],
    "tips": [
      "Pick the highest cost that keeps a login under about a quarter of a second on your server.",
      "Bcrypt only reads the first 72 bytes of a password. The page warns when a password is longer.",
      "Do not use real production passwords on any website you have not checked, including this one. Test passwords are enough to try it out.",
      "A no-match result with the right password usually means the hash was copied with a missing or extra character."
    ],
    "faqs": [
      {
        "q": "What cost should I use for bcrypt?",
        "a": "Cost 12 is a common choice today. The right value is the highest one that keeps hashing under about 250 ms on your server, since each step doubles the time. Increase it as hardware gets faster."
      },
      {
        "q": "Why is the hash different every time?",
        "a": "Each hash includes a new random salt, stored in the hash itself. That way two users with the same password get different hashes. Checking reads the salt back out, so every one of the hashes still matches the password."
      },
      {
        "q": "What do $2a$, $2b$ and $2y$ mean?",
        "a": "They are versions of the bcrypt format. $2b$ is the current one, $2y$ is the same thing in PHP, and $2a$ is older. This tool checks all three and makes $2b$ hashes."
      },
      {
        "q": "Is my password sent anywhere?",
        "a": "No. Hashing and checking run in your browser. The password and hash never leave your device."
      }
    ]
  },
  "article": {
    "heading": "Bcrypt: why slow is good, and how to choose a cost",
    "paragraphs": [
      "Storing passwords as plain text is dangerous, and storing them with a fast hash such as SHA-256 is only a little better. Graphics cards can compute billions of fast hashes per second, so a stolen database of them can be cracked by trying common passwords at enormous speed. Password hashes are designed to be slow, so that each guess costs real time.",
      "Bcrypt, published in 1999, was one of the first widely used password hashes, and it is still supported almost everywhere. It is based on the Blowfish cipher with a deliberately expensive key setup. The cost factor is a power of two: cost 10 runs the setup 1,024 times, cost 12 runs it 4,096 times. Raising the cost by one doubles the time for both you and an attacker.",
      "A bcrypt hash carries everything needed to check it. In $2b$12$ followed by 53 characters, 2b is the version, 12 is the cost, the next 22 characters are the salt, and the last 31 are the hash itself. Because the salt is random and stored in the hash, two users with the same password get different hashes, and precomputed tables of hashes are useless.",
      "Bcrypt has one well known quirk: it uses at most 72 bytes of the password and ignores the rest. For most passwords that is no limit at all, but long passphrases or characters that take several bytes in UTF-8 can reach it. Some systems hash the password with SHA-256 first to get around this, which must then be done the same way at every login.",
      "Newer algorithms exist. Argon2id, the winner of the Password Hashing Competition, can also be made to use a lot of memory, which makes cracking with graphics cards much harder. For new systems it is the usual recommendation. Bcrypt remains a sound choice, and a hash generator and checker is useful for testing logins, seeding a database or checking a hash you were given."
    ]
  }
};

export default copy;
