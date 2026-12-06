import { afterEach, describe, expect, it } from 'vitest';
import { formatNumber, setLanguage, t, type TextKey } from '../src/i18n';
import { bn } from '../src/i18n/bn';
import { en } from '../src/i18n/en';

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('translations', () => {
  afterEach(() => setLanguage('en'));

  it.each(Object.keys(en) as TextKey[])('%s has the same placeholders in Bangla', (key) => {
    expect(placeholders(bn[key])).toEqual(placeholders(en[key]));
  });

  it('has no Bangla text left empty', () => {
    const empty = Object.entries(bn).filter(([, text]) => text.trim() === '');
    expect(empty).toEqual([]);
  });

  it('writes numbers in Bangla digits on a Bangla page', () => {
    setLanguage('bn');
    expect(formatNumber(-12.5, 2)).toBe('−১২.৫০');
    expect(t('predict.close', { error: formatNumber(3.1, 1) })).toBe('খুব কাছাকাছি: মাত্র ৩.১% পার্থক্য।');
    setLanguage('en');
    expect(formatNumber(-12.5, 2)).toBe('−12.50');
  });
});
