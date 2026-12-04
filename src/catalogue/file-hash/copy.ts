import type { ToolCopy } from '../types';

/** File Hash Checker: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  seoTitle: 'File Hash Checker: Verify SHA-256, SHA-1 and MD5 Checksums | YappyKit',
  seoDescription:
    'Check a download against its published checksum. Get the SHA-256, SHA-512, SHA-1 and MD5 of any file and paste a checksum to compare. The file never leaves your device.',
  heroTitle: 'File Hash Checker',
  heroNote:
    'Choose a file and paste the checksum from the download page. You get a clear Matches or Does not match. The file is read on your device and never uploaded.',
  content: {
    howItWorks: [
      'A checksum is a hash of a whole file: a short fingerprint that changes completely if even one byte of the file changes. Download pages publish one so you can check that the file you got is the file they meant to give you.',
      'This page reads the file in a background worker, so the page stays responsive while a large file is processed, and works out its MD5, SHA-1, SHA-256, SHA-384 and SHA-512. The SHA family comes from the browser’s own Web Crypto; MD5 is computed by a small routine on this page, because browsers leave it out on purpose.',
      'Paste the published checksum and the tool recognises the algorithm from its length, finds the matching hash and tells you whether they agree. The file is read from your disk into this page and goes nowhere else.',
    ],
    steps: [
      'Choose a file, or drop or paste one onto the page.',
      'Wait for the progress bar. The five hashes appear when it finishes, each with a Copy button.',
      'Paste the checksum from the download page into Checksum to compare.',
      'Read the verdict: Matches (with the algorithm), Does not match, or Not a checksum this tool can read.',
    ],
    tips: [
      'You can paste the whole line from a SHA256SUMS file, the BSD form "SHA256 (file) = ...", a "sha256:" prefix, or an SRI value such as sha384-... The tool finds the digest in it.',
      'Prefer SHA-256 or SHA-512 when a page offers several. An MD5 match proves the file was not damaged by accident, not that nobody tampered with it.',
      'SHA hashes need the whole file in memory, because Web Crypto has no streaming digest. Files up to roughly 2 GB work in most browsers; past that, use sha256sum or certutil on your computer.',
      'If the hashes do not match, download the file again before assuming the worst. Interrupted downloads are by far the most common cause.',
    ],
    faqs: [
      {
        q: 'Is the file uploaded to work out the hash?',
        a: 'No. The browser reads the file from your disk into this page, and a worker on your own device hashes it. Nothing about the file, not even its name, is sent anywhere.',
      },
      {
        q: 'The checksum matches. Does that mean the file is safe?',
        a: 'It means you have exactly the file whose checksum was published. If the checksum came from the same server as the file, an attacker who replaced one could replace the other. Signed checksums, such as a SHA256SUMS file with a GPG signature, protect against that; a bare checksum protects against damage.',
      },
      {
        q: 'How does it know which algorithm the checksum uses?',
        a: 'From the length. In hex, MD5 is 32 characters, SHA-1 is 40, SHA-256 is 64, SHA-384 is 96 and SHA-512 is 128. An SRI value names its algorithm at the start and is written in Base64.',
      },
      {
        q: 'Is there a file size limit?',
        a: 'For SHA hashes the whole file has to fit in the browser’s memory, which in practice means up to about 2 GB, less on phones. If a file is too big, the page says so rather than giving a wrong answer.',
      },
      {
        q: 'Why is MD5 still offered if it is broken?',
        a: 'Because many download pages and older systems still publish only MD5. It is fine for catching corruption. It is not fine as proof against deliberate tampering, and the page labels it that way.',
      },
    ],
  },
  article: {
    heading: 'Checking a download by hand, with a file you can make yourself',
    paragraphs: [
      'The easiest way to trust a checksum tool is to test it on a file whose answer you already know. Start with the smallest file there is, an empty one. Its SHA-256 is e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855, a value every developer eventually learns to recognise, because seeing it means "this was empty". Make an empty text file, choose it here, and that is exactly what the SHA-256 row shows.',
      'Now make a file with something in it. Open a plain text editor, type hello world, press Enter once, and save it. The file is 12 bytes: eleven letters and spaces plus one newline. Its SHA-256 is a948904f2f0f479b8f8197694b30184b0d2ed1c1cd2a1ec0fb85d299a192a447, and its MD5 is 6f5902ac237024bdd0c176cb93063dc4. Add an exclamation mark before the newline and save again, and the SHA-256 becomes ecf701f727d9e2d77c4aa49ac6fbbcc997278aca010bddeeb961c10cf54d435a. One extra byte, a completely different fingerprint. That is the property a checksum relies on: no download can be one byte off and still match. If your editor saved Windows line endings, the file is 13 bytes and every hash is different again, which is a useful lesson in itself.',
      'Checking a real download works the same way. A Linux release page might list a line such as a948904f...a447  hello.txt. Paste that whole line into Checksum to compare. The tool pulls out the 64-character digest, knows from its length that it is SHA-256, and compares it with the SHA-256 it computed. You get Matches (SHA-256). Paste the BSD form, SHA256 (hello.txt) = a948904f...a447, or the same digest with a sha256: prefix, and the answer is the same.',
      'Web developers meet checksums in another spelling: Subresource Integrity, the integrity attribute on a script tag. It is the same digest written in Base64 with the algorithm in front. For the hello world file, the SHA-256 in that form is sha256-qUiQTy8PR5uPgZdpSzAYSw0u0cHNKh7A+4XSmaGSpEc= and the SHA-384 form is sha384-aztp/wpATyjXXpigZtP8ZP/9mUCHDMaL7OKFRbmnUIazQ9ehNmg4CD5Ljzym/TyA. Paste either one and the tool decodes the Base64 and compares bytes, so you can check a CDN file against the integrity value in your HTML.',
      'It helps to know what a match does and does not prove. It proves your copy is byte for byte the file whose checksum you pasted. It does not prove that file is honest. If an attacker controls the server, they can change the download and the checksum next to it together. That is why serious projects sign their checksum lists with a key you can check separately. A plain checksum guards against interrupted downloads, bad mirrors and disk errors, which covers most real problems. And use SHA-256 or SHA-512 when you have the choice: MD5 and SHA-1 can be forged on purpose.',
      'One practical limit. The browser’s Web Crypto hashes a file in one go, not as a stream, so the whole file has to fit in memory for the SHA rows. Most browsers manage files up to about 2 GB. For a 6 GB disk image, the command-line tools are the better choice: sha256sum on Linux, shasum -a 256 on macOS, certutil -hashfile on Windows. For everything smaller, this page gives the same answers without the file leaving your device.',
    ],
  },
};

export default copy;
