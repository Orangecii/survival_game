"use strict";

const Tile = Object.freeze({ GRASS: 0, WATER: 1, SAND: 2, TREE: 3, BUSH: 4, ROCK: 5, FIRE: 6 });

const Config = Object.freeze({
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
  secondsPerHour: 4,
  maxStat: 100,
  playerHalfSize: 8,
});

// Tọa độ trên bản đồ tính bằng ô, vị trí nhân vật và va chạm tính bằng pixel.
function tileCenter(index) {
  return (index + 0.5) * Config.tileSize;
}
