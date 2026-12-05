/**
 * What a page's content stream actually uses.
 *
 * A page's resources list what it MAY use, and producers often over-list: a
 * font that sits in every page's resources may be drawn on only one of them.
 * Reading the operators answers what the page really selects, so "Helvetica on
 * pages 1, 2 and 4" is a fact about the drawing rather than about the
 * bookkeeping.
 *
 * This is a tokenizer, not a full parser. It understands exactly enough syntax
 * (strings, hex strings, comments, dictionaries, inline images) not to mistake
 * the text "0 0 0 1 k" inside a string for a colour change.
 */

export interface ContentScan {
  /** Resource names given to Tf. */
  fonts: Set<string>;
  /** Resource names given to Do: images and form XObjects. */
  xobjects: Set<string>;
  /** Resource names given to cs and CS (device names too, when written directly). */
  colourSpaces: Set<string>;
  shadings: Set<string>;
  /** Device colour spaces set by the shorthand operators rg, k and g. */
  device: Set<string>;
  inlineImages: number;
  inlineSpaces: Set<string>;
}

const DEVICE_OPS: Record<string, string> = {
  rg: 'DeviceRGB',
  RG: 'DeviceRGB',
  k: 'DeviceCMYK',
  K: 'DeviceCMYK',
  g: 'DeviceGray',
  G: 'DeviceGray',
};

/** Inline images may use these abbreviations (PDF 32000, table 93). */
const INLINE_SPACES: Record<string, string> = {
  G: 'DeviceGray',
  RGB: 'DeviceRGB',
  CMYK: 'DeviceCMYK',
  I: 'Indexed',
};

const isSpace = (c: number) => c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09 || c === 0x0c || c === 0x00;
const isDelim = (c: number) =>
  c === 0x28 || c === 0x29 || c === 0x3c || c === 0x3e || c === 0x5b || c === 0x5d || c === 0x7b || c === 0x7d || c === 0x2f || c === 0x25;

export function scanContent(bytes: Uint8Array): ContentScan {
  const out: ContentScan = {
    fonts: new Set(),
    xobjects: new Set(),
    colourSpaces: new Set(),
    shadings: new Set(),
    device: new Set(),
    inlineImages: 0,
    inlineSpaces: new Set(),
  };
  const n = bytes.length;
  let i = 0;
  // Only names matter as operands here; anything else is pushed as null so
  // positions stay right ("/F1 12 Tf" needs the name two back).
  let operands: (string | null)[] = [];

  const readName = (): string => {
    i++; // the slash
    const start = i;
    while (i < n && !isSpace(bytes[i]!) && !isDelim(bytes[i]!)) i++;
    return String.fromCharCode(...bytes.subarray(start, i)).replace(/#([0-9a-fA-F]{2})/g, (_, h: string) =>
      String.fromCharCode(parseInt(h, 16)),
    );
  };

  const skipString = () => {
    let depth = 0;
    for (; i < n; i++) {
      const c = bytes[i]!;
      if (c === 0x5c) i++; // backslash escapes the next byte
      else if (c === 0x28) depth++;
      else if (c === 0x29 && --depth === 0) {
        i++;
        return;
      }
    }
  };

  /** The dictionary between BI and ID, then the binary data up to EI. */
  const inlineImage = () => {
    out.inlineImages++;
    let key: string | null = null;
    while (i < n) {
      const c = bytes[i]!;
      if (isSpace(c)) {
        i++;
        continue;
      }
      if (c === 0x2f) {
        const name = readName();
        if (key === 'CS' || key === 'ColorSpace') {
          out.inlineSpaces.add(INLINE_SPACES[name] ?? name);
          key = null;
        } else key = name;
        continue;
      }
      if (c === 0x49 && bytes[i + 1] === 0x44 && isSpace(bytes[i + 2] ?? 0x20)) {
        i += 3;
        break;
      }
      if (c === 0x28) skipString();
      else i++;
      if (key !== null && !isSpace(c)) key = null;
    }
    // The data is binary and may contain anything; it ends at whitespace, EI,
    // then whitespace or the end of the stream.
    while (i < n) {
      if (
        isSpace(bytes[i]!) &&
        bytes[i + 1] === 0x45 &&
        bytes[i + 2] === 0x49 &&
        (i + 3 >= n || isSpace(bytes[i + 3]!))
      ) {
        i += 3;
        return;
      }
      i++;
    }
  };

  while (i < n) {
    const c = bytes[i]!;
    if (isSpace(c)) {
      i++;
    } else if (c === 0x25) {
      while (i < n && bytes[i] !== 0x0a && bytes[i] !== 0x0d) i++;
    } else if (c === 0x28) {
      skipString();
      operands.push(null);
    } else if (c === 0x3c && bytes[i + 1] === 0x3c) {
      i += 2;
      operands.push(null);
    } else if (c === 0x3e && bytes[i + 1] === 0x3e) {
      i += 2;
    } else if (c === 0x3c) {
      while (i < n && bytes[i] !== 0x3e) i++;
      i++;
      operands.push(null);
    } else if (c === 0x2f) {
      operands.push(readName());
    } else if (c === 0x5b || c === 0x5d || c === 0x7b || c === 0x7d || c === 0x29 || c === 0x3e) {
      i++;
    } else {
      const start = i;
      while (i < n && !isSpace(bytes[i]!) && !isDelim(bytes[i]!)) i++;
      const word = String.fromCharCode(...bytes.subarray(start, i));
      if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(word) || word === 'true' || word === 'false' || word === 'null') {
        operands.push(null);
        continue;
      }
      const last = operands[operands.length - 1];
      if (word === 'Tf') {
        const font = operands[operands.length - 2];
        if (font) out.fonts.add(font);
      } else if (word === 'Do' && last) out.xobjects.add(last);
      else if ((word === 'cs' || word === 'CS') && last) out.colourSpaces.add(last);
      else if (word === 'sh' && last) out.shadings.add(last);
      else if (DEVICE_OPS[word]) out.device.add(DEVICE_OPS[word]);
      else if (word === 'BI') inlineImage();
      operands = [];
    }
  }
  return out;
}
