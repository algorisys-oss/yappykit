import { Md5, digest, toHex, type HashAlgorithm, type ShaAlgorithm } from './hash';

/**
 * Digests of a whole file, read as a stream so progress can be shown.
 *
 * MD5 is fed chunk by chunk. WebCrypto's digest() has no streaming form, so
 * for the SHA family the chunks are gathered and hashed once at the end: the
 * file has to fit in memory, which in practice limits it to a couple of
 * gigabytes. Runs in a worker (./file-hash.worker) so the page stays usable.
 */
export async function hashBlob(
  blob: Blob,
  algorithms: readonly HashAlgorithm[],
  onProgress?: (fraction: number) => void,
): Promise<Partial<Record<HashAlgorithm, string>>> {
  const md5 = algorithms.includes('MD5') ? new Md5() : null;
  const sha = algorithms.filter((a): a is ShaAlgorithm => a !== 'MD5');
  const all = sha.length ? new Uint8Array(blob.size) : null;

  let read = 0;
  const reader = blob.stream().getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    md5?.update(value);
    all?.set(value, read);
    read += value.length;
    onProgress?.(blob.size ? Math.min(read / blob.size, 0.99) : 0.99);
  }

  const out: Partial<Record<HashAlgorithm, string>> = {};
  if (md5) out.MD5 = toHex(md5.digest());
  const shas = await Promise.all(sha.map((a) => digest(a, all!)));
  sha.forEach((a, i) => (out[a] = toHex(shas[i]!)));
  onProgress?.(1);
  return out;
}
