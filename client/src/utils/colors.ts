export const TARGET_COLOR = '#ff6b6b';
export const DISTRACTOR_COLOR = '#636e72';
export const HIGHLIGHT_COLOR = '#ffd93d';
export const SUCCESS_COLOR = '#00b894';
export const NEUTRAL_COLORS = [
  '#6c5ce7', '#00cec9', '#fd79a8', '#e17055',
  '#0984e3', '#00b894', '#fdcb6e', '#d63031',
  '#a29bfe', '#55efc4', '#74b9ff', '#ffeaa7',
];

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
