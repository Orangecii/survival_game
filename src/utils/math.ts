export interface Point {
  x: number;
  y: number;
}

export function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
