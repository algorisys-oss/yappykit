/**
 * The Scientific Calculator's entry point: expression.ts's parser (no eval,
 * ever) behind an input cap, plus the one spelling people type that the parser
 * does not take, x for times.
 */
import { evaluate, formatResult, type AngleUnit } from './expression';

/**
 * Parsing is linear, so the cap is generous; it exists so a pasted novel
 * cannot nest brackets deep enough to exhaust the call stack.
 */
export const MAX_EXPRESSION_CHARS = 1000;

export function calculate(input: string, angle: AngleUnit): { value: number; text: string } {
  if (input.length > MAX_EXPRESSION_CHARS) {
    throw new Error(`That calculation is too long. Keep it under ${MAX_EXPRESSION_CHARS.toLocaleString('en')} characters.`);
  }
  // Only between numbers or brackets, so exp(1) keeps its x.
  const typed = input.replace(/(?<=[\d.)])\s*x\s*(?=[\d.(])/gi, '×');
  const value = evaluate(typed, { angle });
  return { value, text: formatResult(value) };
}
