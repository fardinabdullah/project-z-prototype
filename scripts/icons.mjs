// Draws the app icon as PNG files for the web app manifest, with no image libraries.
// Run: node scripts/icons.mjs. The shapes match public/icon.svg (a 64-unit square).
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const BG = hex('#080d16');
const ARC = hex('#5f7391');
const ROD = hex('#dfe7f2');
const BOB = hex('#f0b65a');

/** Distance from point p to the segment a–b. */
function toSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/** Colour at a point in icon units, or null for transparent. */
function shade(x, y, maskable) {
  if (maskable) {
    // Maskable icons are cropped to a circle by some phones: fill the square, shrink the art.
    x = 32 + (x - 32) / 0.78;
    y = 32 + (y - 32) / 0.78;
  } else {
    // Rounded corners, radius 14.
    const cx = Math.min(Math.max(x, 14), 50);
    const cy = Math.min(Math.max(y, 14), 50);
    if (Math.hypot(x - cx, y - cy) > 14) return null;
  }
  if (Math.hypot(x - 46, y - 42) <= 8) return BOB;
  if (Math.hypot(x - 32, y - 12) <= 3) return ROD;
  if (toSegment(x, y, 32, 12, 46, 42) <= 1.5) return ROD;
  // The dashed swing arc: centre (32, 24.73), radius 24, below the chord y = 38.
  const r = Math.hypot(x - 32, y - 24.733);
  if (Math.abs(r - 24) <= 1.25 && y >= 38) {
    const along = 24 * Math.acos(Math.max(-1, Math.min(1, (x - 12 - 20) / 24 * -1)));
    if (along % 6 < 2) return ARC;
  }
  return BG;
}

function png(size, maskable) {
  const SUB = 4;
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0; // no filter
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0, 0];
      for (let sy = 0; sy < SUB; sy++) {
        for (let sx = 0; sx < SUB; sx++) {
          const c = shade(((px + (sx + 0.5) / SUB) * 64) / size, ((py + (sy + 0.5) / SUB) * 64) / size, maskable);
          if (c) {
            sum[0] += c[0];
            sum[1] += c[1];
            sum[2] += c[2];
            sum[3] += 255;
          }
        }
      }
      const n = SUB * SUB;
      const covered = sum[3] / 255;
      const o = py * (size * 4 + 1) + 1 + px * 4;
      for (let k = 0; k < 3; k++) raw[o + k] = covered ? Math.round(sum[k] / covered) : 0;
      raw[o + 3] = Math.round(sum[3] / n);
    }
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

writeFileSync('public/icons/icon-192.png', png(192, false));
writeFileSync('public/icons/icon-512.png', png(512, false));
writeFileSync('public/icons/maskable-512.png', png(512, true));
writeFileSync('public/icons/apple-touch-icon.png', png(180, true));
console.log('Icons written to public/icons/');
