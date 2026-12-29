// Cùng seed sẽ cho cùng vị trí cây, bụi và đá khi chơi lại.
export function mulberry(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseSeed(value: string | null) {
  return value !== null && /^\d{1,10}$/.test(value) && Number(value) <= 0xffffffff
    ? Number(value)
    : undefined;
}
