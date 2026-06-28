// Deterministic string hash so the same seed always produces the same number
// on both server and client — safe for SSR/static generation, unlike
// Math.random() or Date.now(), which would cause hydration mismatches.
export function hashTo(seed: string, min: number, max: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h << 5) - h + seed.charCodeAt(i);
    h |= 0;
  }
  return min + (Math.abs(h) % (max - min));
}
