import type { Simulation } from '../../core/simulation';
import type { ExperimentModule } from '../../core/types';
import type { FitSpec, Row } from './types';

export interface Column {
  key: string;
  label: string;
  unit: string;
  digits: number;
}

/** The run's parameters and results as one row, or null while a result is still missing. */
export function rowFrom(sim: Simulation): Row | null {
  const results = sim.experiment.results ?? [];
  const row: Record<string, number> = {};
  for (const spec of sim.experiment.params) if (!spec.hidden) row[spec.key] = sim.params[spec.key]!;
  for (const result of results) {
    const value = result.get(sim.state, sim.params);
    if (value === null || !Number.isFinite(value)) return null;
    row[result.key] = value;
  }
  return row;
}

/** Parameters that differ between rows come first; ones that never changed are dropped. */
export function columnsFor(experiment: ExperimentModule, rows: readonly Row[], label: (key: string) => string): Column[] {
  const varying = experiment.params.filter(
    (p) => !p.hidden && (rows.length < 2 || rows.some((r) => r[p.key] !== rows[0]![p.key])),
  );
  return [
    ...varying.map((p) => ({ key: p.key, label: label(p.label), unit: p.unit, digits: 3 })),
    ...(experiment.results ?? []).map((r) => ({ key: r.key, label: label(r.label), unit: r.unit, digits: r.digits })),
  ];
}

export interface LineFit {
  slope: number;
  intercept: number;
  /** Fraction of the spread in y explained by the line: 1 is perfect. */
  r2: number;
  points: { x: number; y: number }[];
}

/** Ordinary least squares. Needs two distinct x values. */
export function leastSquares(points: readonly { x: number; y: number }[]): LineFit | null {
  const n = points.length;
  if (n < 2) return null;
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const { x, y } of points) {
    sxx += (x - mx) ** 2;
    sxy += (x - mx) * (y - my);
    syy += (y - my) ** 2;
  }
  if (sxx < 1e-12) return null;
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const r2 = syy < 1e-12 ? 1 : (sxy * sxy) / (sxx * syy);
  return { slope, intercept, r2, points: [...points] };
}

export function fitRows(spec: FitSpec, rows: readonly Row[]): LineFit | null {
  const points = rows
    .filter((r) => r[spec.x.key] !== undefined && r[spec.y.key] !== undefined)
    .map((r) => ({ x: r[spec.x.key]! ** spec.x.power, y: r[spec.y.key]! ** spec.y.power }));
  return leastSquares(points);
}

/**
 * Comma-separated values for a spreadsheet. Numbers always use plain digits and
 * a full stop, whatever the page language, so Excel and Sheets can read them.
 */
export function toCsv(columns: readonly Column[], rows: readonly Row[]): string {
  const quote = (text: string) => (/[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
  const header = columns.map((c) => quote(c.unit ? `${c.label} (${c.unit})` : c.label));
  const lines = rows.map((row) => columns.map((c) => String(Number(row[c.key]!.toPrecision(10)))));
  return [header, ...lines].map((cells) => cells.join(',')).join('\r\n') + '\r\n';
}
