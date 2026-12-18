import { formatNumber, localDigits } from '../../i18n';

/** A number for a worked solution, in the page's digits. */
export const num = (value: number, digits = 2) => formatNumber(value, digits);

/** Negative numbers go in brackets when substituted into a formula. */
export const term = (value: number, digits = 2) =>
  value < 0 ? `(${num(value, digits)})` : num(value, digits);

/**
 * A substituted line, whose literal digits follow the page's digits. General
 * formulas such as T = 2π√(L/g) stay as written: Bangla ৪ looks like 8.
 */
export const line = (text: string) => localDigits(text);
