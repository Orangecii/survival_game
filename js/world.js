"use strict";

class World {
  constructor(seed = Math.floor(Math.random() * 0x100000000)) {
    this.seed = seed >>> 0;
    this.fuel = Config.maxFuel;
    this.fireX = tileCenter(Config.fire.x);
    this.fireY = tileCenter(Config.fire.y);
    this.tiles = generateIsland(this.seed);
    this.changingTiles = new Set();
  }

  get fireLit() {
    return this.fuel > 0;
  }

  distanceToFire(entity) {
    return Math.hypot(entity.x - this.fireX, entity.y - this.fireY);
  }

  isSolid(x, y) {
    const tile = this.tiles[y]?.[x];
    if (!tile) return true;
    if (tile.type === Tile.TREE) return tile.active;
    return tile.type !== Tile.GRASS && tile.type !== Tile.SAND;
  }

  blocked(x, y, half) {
    const left = Math.floor((x - half) / Config.tileSize);
    const right = Math.floor((x + half) / Config.tileSize);
    const top = Math.floor((y - half) / Config.tileSize);
    const bottom = Math.floor((y + half) / Config.tileSize);
    return (
      this.isSolid(left, top) ||
      this.isSolid(right, top) ||
      this.isSolid(left, bottom) ||
      this.isSolid(right, bottom)
    );
  }

  move(entity, dx, dy, half) {
    // Kiểm tra riêng từng trục để nhân vật trượt dọc theo vật cản.
    if (!this.blocked(entity.x + dx, entity.y, half)) entity.x += dx;
    if (!this.blocked(entity.x, entity.y + dy, half)) entity.y += dy;
  }

  deplete(tile, seconds) {
    tile.active = false;
    tile.hits = 0;
    tile.regrowTime = seconds;
    this.changingTiles.add(tile);
  }

  update(seconds, hours) {
    this.fuel = Math.max(0, this.fuel - hours);
    // Tài nguyên ngoài màn hình vẫn mọc lại mà không phải duyệt cả đảo.
    for (const tile of this.changingTiles) {
      tile.shake = Math.max(0, tile.shake - seconds);
      tile.regrowTime = Math.max(0, tile.regrowTime - seconds);
      if (tile.regrowTime === 0) tile.active = true;
      if (tile.active && !tile.shake) this.changingTiles.delete(tile);
    }
  }
}
