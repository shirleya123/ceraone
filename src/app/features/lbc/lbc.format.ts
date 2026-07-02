/** Format a duration in seconds as a compact outage string. */
export function fmtSec(s: number): string {
  if (s <= 0) return '0 s';
  if (s < 1) return s.toFixed(2) + ' s';
  if (s < 120) return s.toFixed(1) + ' s';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sc = Math.round(s % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m ${sc}s`;
}

/** Format an availability percentage with adaptive precision. */
export function fmtA(v: number): string {
  if (v >= 100) return '100.000000';
  if (v >= 99.9999) return v.toFixed(6);
  if (v >= 99.999) return v.toFixed(5);
  if (v >= 99.99) return v.toFixed(4);
  return v.toFixed(3);
}

/** Format a number with fixed decimals, or em-dash when invalid. */
export function n(v: number, dp = 2): string {
  return isNaN(v) || v === undefined ? '—' : v.toFixed(dp);
}
