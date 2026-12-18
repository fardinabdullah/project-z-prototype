import type { FitSpec, ResultSpec } from '../../features/data/types';
import { NONE } from '../shared/params';

/** state: [x, y, vx, vy, peak, landedAt] */
const landed = (state: readonly number[]) => state[5] !== NONE;

export const results: readonly ResultSpec[] = [
  { key: 'range', label: 'projectile.range', unit: 'm', digits: 2, get: (s) => (landed(s) ? s[0]! : null) },
  { key: 'peak', label: 'projectile.peak', unit: 'm', digits: 2, get: (s) => (landed(s) ? s[4]! : null) },
  { key: 'flightTime', label: 'data.projectile.time', unit: 's', digits: 2, get: (s) => (landed(s) ? s[5]! : null) },
];

export const fits: readonly FitSpec[] = [
  {
    // Over level ground without air, R = (sin 2θ / g) v²: the slope gives g.
    id: 'rangeSpeed',
    label: 'data.projectile.fit',
    x: { key: 'speed', power: 2 },
    y: { key: 'range', power: 1 },
    result: {
      label: 'data.projectile.g',
      unit: 'm/s²',
      digits: 2,
      from(slope, _intercept, rows) {
        const angle = rows[0]?.angle;
        if (angle === undefined || slope <= 0 || rows.some((r) => r.angle !== angle)) return null;
        return Math.sin((2 * angle * Math.PI) / 180) / slope;
      },
    },
    note: 'data.projectile.note',
  },
  {
    // Flight time over level ground is 2v sin θ / g: straight against speed.
    id: 'timeSpeed',
    label: 'data.projectile.fitTime',
    x: { key: 'speed', power: 1 },
    y: { key: 'flightTime', power: 1 },
  },
];
