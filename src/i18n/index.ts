import { en } from './en';

export type TextKey = keyof typeof en;

const text: Record<TextKey, string> = en;

/** Look up text and fill in {placeholders}. */
export function t(key: TextKey, values: Record<string, string> = {}): string {
  return text[key].replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

/** Fixed decimals with a real minus sign, and never "-0.00". */
export function formatNumber(value: number, digits: number): string {
  const fixed = value.toFixed(digits);
  return Number(fixed) === 0 ? fixed.replace('-', '') : fixed.replace('-', '−');
}
