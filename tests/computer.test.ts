import { describe, expect, it } from 'vitest';
import {
  MATRIX,
  STAGES,
  TOTAL_MS,
  binary,
  describeKey,
  hex,
  textBytes,
  timeline,
  unicodeName,
} from '../src/topics/computer/keystroke';
import { en } from '../src/i18n/en';

describe('keypress walkthrough', () => {
  it('sends the USB HID usage IDs from the standard', () => {
    expect(describeKey('a')!.usage).toBe(0x04);
    expect(describeKey('z')!.usage).toBe(0x1d);
    expect(describeKey('1')!.usage).toBe(0x1e);
    expect(describeKey('9')!.usage).toBe(0x26);
    expect(describeKey('0')!.usage).toBe(0x27);
    expect(describeKey(' ')!.usage).toBe(0x2c);
  });

  it('builds an 8-byte report with Shift in the first byte', () => {
    expect(describeKey('a')!.report).toEqual([0, 0, 0x04, 0, 0, 0, 0, 0]);
    const capital = describeKey('A')!;
    expect(capital.shift).toBe(true);
    expect(capital.report).toEqual([0x02, 0, 0x04, 0, 0, 0, 0, 0]);
  });

  it('gives the Unicode number and bytes of the letter', () => {
    const key = describeKey('a')!;
    expect(unicodeName(key.codePoint)).toBe('U+0061');
    expect(binary(key.codePoint)).toBe('01100001');
    expect(key.utf8).toEqual([0x61]);
    expect(describeKey('A')!.codePoint).toBe(65);
    expect(textBytes('ক').map((b) => hex(b))).toEqual(['E0', 'A6', '95']);
  });

  it('finds every covered key in the grid', () => {
    for (const row of MATRIX) {
      for (const char of row) {
        const key = describeKey(char)!;
        expect(MATRIX[key.row - 1]![key.col - 1]).toBe(char);
      }
    }
    expect(describeKey('g')).toMatchObject({ row: 3, col: 5 });
  });

  it('skips keys it does not explain', () => {
    expect(describeKey('Enter')).toBeNull();
    expect(describeKey('ক')).toBeNull();
    expect(describeKey('!')).toBeNull();
  });

  it('takes about 27 ms from key to light', () => {
    expect(TOTAL_MS).toBeCloseTo(26.93, 2);
    const steps = timeline();
    expect(steps).toHaveLength(STAGES.length);
    const last = steps.at(-1)!;
    expect(last.start + last.ms).toBeCloseTo(TOTAL_MS, 9);
  });

  it('has a title and an explanation for every step', () => {
    for (const stage of STAGES) {
      expect(Object.keys(en)).toContain(`computer.stage.${stage.id}.title`);
      expect(Object.keys(en)).toContain(`computer.stage.${stage.id}.body`);
    }
  });
});
