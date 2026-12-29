export const WorldConfig = Object.freeze({
  tileSize: 32,
  columns: 128,
  rows: 128,
  viewWidth: 800,
  viewHeight: 576,
  get spawn() {
    return { x: Math.floor(this.columns / 2), y: Math.floor(this.rows / 2) };
  },
  get fire() {
    return { x: this.spawn.x + 3, y: this.spawn.y };
  },
  maxFuel: 14,
  safeRadius: 130,
});
