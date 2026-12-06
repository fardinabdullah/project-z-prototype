import { bn } from './bn';
import { en } from './en';

export type TextKey = keyof typeof en;
export type Language = 'bn' | 'en';

const tables: Record<Language, Record<TextKey, string>> = { en, bn };
const STORAGE_KEY = 'projectz.language';
const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Bangla unless the visitor chose English before. */
function initialLanguage(): Language {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'bn';
  } catch {
    return 'bn'; // storage can be blocked; the default still works
  }
}

let language: Language = typeof window === 'undefined' ? 'en' : initialLanguage();
const listeners = new Set<() => void>();

export const getLanguage = (): Language => language;

export function setLanguage(next: Language): void {
  language = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Not saved, but the switch still applies to this visit.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Look up text in the current language and fill in {placeholders}. */
export function t(key: TextKey, values: Record<string, string> = {}): string {
  return tables[language][key].replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

/** Write 0-9 as Bangla digits when the page is in Bangla, as the textbooks do. */
export function localDigits(text: string): string {
  return language === 'bn' ? text.replace(/[0-9]/g, (d) => BANGLA_DIGITS[Number(d)]!) : text;
}

/** Fixed decimals with a real minus sign, never "-0.00", in the page's digits. */
export function formatNumber(value: number, digits: number): string {
  const fixed = value.toFixed(digits);
  return localDigits(Number(fixed) === 0 ? fixed.replace('-', '') : fixed.replace('-', '−'));
}
