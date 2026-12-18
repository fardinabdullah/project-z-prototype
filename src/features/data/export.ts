import { colors } from '../../ui/theme';

/** Offer a file to the student as a normal download. */
export function download(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A CSV file. The byte-order mark makes Excel read Bangla headings correctly. */
export function downloadCsv(filename: string, csv: string): void {
  download(filename, new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }));
}

/** Save a canvas as PNG on the dark lab background, since the canvas itself is transparent. */
export function downloadPng(filename: string, source: HTMLCanvasElement): void {
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = colors.panel;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0);
  canvas.toBlob((blob) => blob && download(filename, blob), 'image/png');
}
