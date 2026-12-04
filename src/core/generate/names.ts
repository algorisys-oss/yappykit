/**
 * Made-up names and usernames for test data, sign-up forms and placeholders.
 *
 * The lists are short, built in and drawn from many languages, so a batch of
 * test users does not look like one country's phone book. A full name is any
 * first name with any last name, so the result is a plausible name, not a real
 * person's.
 */
import { cryptoBytes, randomBelow, type RandomBytes } from './random';
import { pickItems } from './pick';

export type NameStyle = 'full' | 'first' | 'username';

export const FIRST_NAMES = [
  'Aaliyah', 'Abel', 'Ada', 'Aiko', 'Akira', 'Alba', 'Alejandro', 'Amara', 'Amir', 'Ana',
  'Anders', 'Anya', 'Arjun', 'Astrid', 'Aylin', 'Beatriz', 'Ben', 'Bianca', 'Bo', 'Camille',
  'Carlos', 'Chen', 'Chiara', 'Chloe', 'Dana', 'Daniel', 'Darius', 'Dev', 'Elena', 'Elif',
  'Emil', 'Emma', 'Eric', 'Esther', 'Ezra', 'Farah', 'Fatima', 'Felix', 'Freya', 'Gabriel',
  'Grace', 'Hana', 'Hassan', 'Hiro', 'Ida', 'Ines', 'Isaac', 'Ivan', 'Jamal', 'Jana',
  'Javier', 'Ji-woo', 'Jonas', 'Kai', 'Kamala', 'Kenji', 'Kofi', 'Lars', 'Leila', 'Lena',
  'Leo', 'Lucia', 'Luka', 'Malik', 'Marco', 'Maria', 'Mateo', 'Maya', 'Mei', 'Mila',
  'Nadia', 'Nia', 'Nikhil', 'Noah', 'Nora', 'Olga', 'Omar', 'Oscar', 'Paulo', 'Priya',
  'Quinn', 'Rafael', 'Ravi', 'Rosa', 'Rui', 'Samir', 'Sana', 'Sara', 'Sofia', 'Tariq',
  'Thea', 'Tomas', 'Uma', 'Valentina', 'Victor', 'Wen', 'Yara', 'Yusuf', 'Zainab', 'Zoe',
];

export const LAST_NAMES = [
  'Abara', 'Adams', 'Ahmed', 'Alvarez', 'Andersen', 'Bauer', 'Becker', 'Bianchi', 'Brown', 'Campbell',
  'Castro', 'Chandra', 'Chen', 'Costa', 'Cruz', 'Dang', 'Das', 'Diaz', 'Dubois', 'Eriksson',
  'Evans', 'Fernandes', 'Fischer', 'Fontaine', 'Garcia', 'Gonzalez', 'Gupta', 'Haddad', 'Hansen', 'Hassan',
  'Hoffmann', 'Hughes', 'Ibrahim', 'Ito', 'Iyer', 'Jansen', 'Jensen', 'Johansson', 'Kaur', 'Khan',
  'Kim', 'Kowalski', 'Kumar', 'Larsen', 'Laurent', 'Lee', 'Lindqvist', 'Lopez', 'Martin', 'Mendes',
  'Moreau', 'Murphy', 'Nakamura', 'Nguyen', 'Novak', 'Nowak', 'Okafor', 'Okoro', 'Oliveira', 'Olsen',
  'Park', 'Patel', 'Pereira', 'Petrov', 'Popescu', 'Quinn', 'Ramos', 'Reddy', 'Reyes', 'Ricci',
  'Rossi', 'Russo', 'Saito', 'Santos', 'Sato', 'Schmidt', 'Sharma', 'Silva', 'Singh', 'Sokolov',
  'Suzuki', 'Tanaka', 'Taylor', 'Torres', 'Tran', 'Usman', 'Varga', 'Vargas', 'Volkov', 'Wagner',
  'Walsh', 'Wang', 'Weber', 'Wilson', 'Wong', 'Yamamoto', 'Yilmaz', 'Young', 'Zhang', 'Zielinski',
];

const ADJECTIVES = [
  'amber', 'bold', 'brave', 'bright', 'calm', 'clever', 'cosmic', 'curious', 'daring', 'eager',
  'fuzzy', 'gentle', 'golden', 'happy', 'hidden', 'jolly', 'keen', 'lucky', 'mellow', 'misty',
  'nimble', 'noble', 'quick', 'quiet', 'rapid', 'rusty', 'silent', 'silver', 'sleepy', 'sly',
  'snowy', 'solar', 'sunny', 'swift', 'tidy', 'velvet', 'witty', 'wild', 'windy', 'zesty',
];

const ANIMALS = [
  'badger', 'bear', 'beaver', 'bison', 'crane', 'crow', 'deer', 'dolphin', 'eagle', 'falcon',
  'ferret', 'finch', 'fox', 'gecko', 'heron', 'ibis', 'koala', 'lemur', 'lion', 'llama',
  'lynx', 'marten', 'moose', 'newt', 'otter', 'owl', 'panda', 'puffin', 'quail', 'raven',
  'robin', 'seal', 'sparrow', 'squid', 'stoat', 'tiger', 'toucan', 'walrus', 'whale', 'wolf',
];

export const MAX_NAMES = 100;

function one(list: readonly string[], bytes: RandomBytes): string {
  return list[randomBelow(list.length, bytes)]!;
}

function draw(style: NameStyle, bytes: RandomBytes): string {
  if (style === 'full') return `${one(FIRST_NAMES, bytes)} ${one(LAST_NAMES, bytes)}`;
  const digits = String(randomBelow(100, bytes)).padStart(2, '0');
  return `${one(ADJECTIVES, bytes)}_${one(ANIMALS, bytes)}${digits}`;
}

/** `count` different names; with 100 first names there is always room for 100 without a repeat. */
export function generateNames(style: NameStyle, count: number, bytes: RandomBytes = cryptoBytes): string[] {
  if (!Number.isInteger(count) || count < 1 || count > MAX_NAMES) throw new Error(`Ask for from 1 to ${MAX_NAMES} names.`);
  if (style === 'first') return pickItems(FIRST_NAMES, count, bytes);
  const out = new Set<string>();
  while (out.size < count) out.add(draw(style, bytes));
  return [...out];
}
