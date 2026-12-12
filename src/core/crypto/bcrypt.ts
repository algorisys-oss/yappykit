/**
 * Bcrypt hashing and checking, through bcryptjs. Bcrypt is slow on purpose,
 * and each step of cost doubles the time, so this runs in bcrypt.worker.ts;
 * the page never calls it on the main thread.
 *
 * Bcrypt reads at most 72 bytes of the password and ignores the rest. That is
 * the algorithm, not this tool, so the page warns rather than truncating
 * silently or refusing.
 */
import bcrypt from 'bcryptjs';

export const BCRYPT_MAX_BYTES = 72;
export const MIN_COST = 4;
export const MAX_COST = 15;

export type BcryptRequest = { kind: 'hash'; password: string; cost: number } | { kind: 'check'; password: string; hash: string };
export type BcryptResult = { hash: string } | { match: boolean };

export interface BcryptParts {
  version: string;
  cost: number;
  salt: string;
}

const HASH = /^\$(2[abxy]?)\$(\d{2})\$([./A-Za-z0-9]{22})([./A-Za-z0-9]{31})$/;

export function parseBcrypt(hash: string): BcryptParts | null {
  const m = HASH.exec(hash.trim());
  return m ? { version: m[1]!, cost: Number(m[2]), salt: m[3]! } : null;
}

export function passwordBytes(password: string): number {
  return new TextEncoder().encode(password).length;
}

export async function bcryptJob(req: BcryptRequest): Promise<BcryptResult> {
  if (req.kind === 'hash') {
    if (!Number.isInteger(req.cost) || req.cost < MIN_COST || req.cost > MAX_COST) throw new Error(`The cost must be a whole number from ${MIN_COST} to ${MAX_COST}.`);
    return { hash: await bcrypt.hash(req.password, req.cost) };
  }
  const hash = req.hash.trim();
  if (!parseBcrypt(hash)) throw new Error('That is not a bcrypt hash. A bcrypt hash is 60 characters and starts with $2a$, $2b$ or $2y$ and the cost.');
  return { match: await bcrypt.compare(req.password, hash) };
}
