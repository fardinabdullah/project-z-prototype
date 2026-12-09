/**
 * One keypress, followed from the key switch to light on the screen.
 * Plain data and pure functions, so the page, tests and a future mentor can share them.
 */

export type NodeId = 'keyboard' | 'usb' | 'cpu' | 'ram' | 'gpu' | 'monitor';
export type EdgeId = 'cable' | 'irq' | 'dma' | 'membus' | 'draw' | 'hdmi';

export interface Stage {
  id: string;
  /** Parts of the computer that are busy in this step. */
  nodes: readonly NodeId[];
  /** The connection the data travels along, if it moves between parts. */
  edge?: EdgeId;
  /** Typical time for this step on a desktop with a 60 Hz monitor, in milliseconds. */
  ms: number;
}

export const STAGES = [
  { id: 'press', nodes: ['keyboard'], ms: 5 }, // contact bounce settles
  { id: 'scan', nodes: ['keyboard'], ms: 1 }, // one sweep of the key grid
  { id: 'code', nodes: ['keyboard'], ms: 0.1 },
  { id: 'usb', nodes: ['keyboard', 'usb'], edge: 'cable', ms: 4 }, // average wait for an 8 ms poll
  { id: 'dma', nodes: ['usb', 'ram'], edge: 'dma', ms: 0.01 },
  { id: 'interrupt', nodes: ['usb', 'cpu'], edge: 'irq', ms: 0.02 },
  { id: 'os', nodes: ['cpu', 'ram'], edge: 'membus', ms: 0.5 },
  { id: 'app', nodes: ['cpu', 'ram'], edge: 'membus', ms: 1 },
  { id: 'render', nodes: ['cpu', 'gpu'], edge: 'draw', ms: 2 },
  { id: 'display', nodes: ['gpu', 'monitor'], edge: 'hdmi', ms: 8.3 }, // average wait for the next 60 Hz frame
  { id: 'screen', nodes: ['monitor'], ms: 5 }, // liquid crystals turn
] as const satisfies readonly Stage[];

export type StageId = (typeof STAGES)[number]['id'];

export const TOTAL_MS = STAGES.reduce((sum, stage) => sum + stage.ms, 0);

/**
 * Key positions in the keyboard's wiring grid. Real keyboards wire keys in
 * their own odd order; this uses the visible rows so students can find the key.
 */
export const MATRIX = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', ' '] as const;

/** Where the operating system keeps the report and the text, for the picture only. */
export const REPORT_ADDRESS = 0x7ff3_1200;
export const TEXT_ADDRESS = 0x0042_a000;

export const SHIFT_BIT = 0x02; // left Shift in the report's first byte

export interface KeyInfo {
  /** The character the key produces, such as "a", "A" or " ". */
  char: string;
  shift: boolean;
  /** Grid position, counted from 1 like a person would. */
  row: number;
  col: number;
  /** USB HID usage ID, the number the keyboard sends. */
  usage: number;
  /** The 8-byte report: modifier, reserved, then up to six keys. */
  report: number[];
  codePoint: number;
  utf8: number[];
}

/** Everything the walkthrough shows about one key, or null for keys it does not cover. */
export function describeKey(char: string): KeyInfo | null {
  if (char.length !== 1 || !/[a-zA-Z0-9 ]/.test(char)) return null;
  const lower = char.toLowerCase();
  const shift = char !== lower;
  const rowIndex = MATRIX.findIndex((row) => row.includes(lower));
  const colIndex = MATRIX[rowIndex]!.indexOf(lower);
  const usage = usageId(lower);
  return {
    char,
    shift,
    row: rowIndex + 1,
    col: colIndex + 1,
    usage,
    report: [shift ? SHIFT_BIT : 0, 0, usage, 0, 0, 0, 0, 0],
    codePoint: char.codePointAt(0)!,
    utf8: [...new TextEncoder().encode(char)],
  };
}

/** USB HID usage IDs: a–z are 4–29, 1–9 are 30–38, 0 is 39, space is 44. */
function usageId(lower: string): number {
  if (lower === ' ') return 0x2c;
  if (lower === '0') return 0x27;
  if (lower >= '1' && lower <= '9') return 0x1e + Number(lower) - 1;
  return 0x04 + lower.charCodeAt(0) - 'a'.charCodeAt(0);
}

export function hex(value: number, width = 2): string {
  return value.toString(16).toUpperCase().padStart(width, '0');
}

export function binary(value: number): string {
  return value.toString(2).padStart(8, '0');
}

export function unicodeName(codePoint: number): string {
  return `U+${hex(codePoint, 4)}`;
}

/** The bytes of the typed text, as a program would keep them in memory (UTF-8). */
export function textBytes(text: string): number[] {
  return [...new TextEncoder().encode(text)];
}

/** Stages of the flow in order of time, with when each starts. */
export function timeline(): { id: StageId; start: number; ms: number }[] {
  let start = 0;
  return STAGES.map((stage) => {
    const entry = { id: stage.id, start, ms: stage.ms };
    start += stage.ms;
    return entry;
  });
}
