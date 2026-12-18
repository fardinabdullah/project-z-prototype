/** Canvas can't read CSS classes, so the colours it shares with styles.css live here too. */
export const colors = {
  ink: '#e6ecf5',
  muted: '#93a4bd',
  line: '#34445f',
  faint: '#18233a',
  panel: '#0e1625',
  brass: '#f0b65a',
  position: '#f0b65a',
  velocity: '#6fd3e3',
  acceleration: '#f2877b',
} as const;

export const fonts = {
  sans: '"IBM Plex Sans", "Noto Sans Bengali", "Nirmala UI", system-ui, sans-serif',
  mono: '"IBM Plex Mono", "Noto Sans Bengali", "Nirmala UI", ui-monospace, monospace',
} as const;
