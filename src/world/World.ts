import { WorldConfig as Config } from "../config/world.config";
import type { Point } from "../utils/math";
import { Tile, tileCenter, type TileState } from "./Tile";
import { generateIsland } from "./TerrainGenerator";

export class World {
  readonly seed: number;
  fuel: number;
  fireX: number;
  fireY: number;
  readonly tiles: TileState[][];
  readonly changingTiles = new Set<TileState>();

  constructor(seed = Math.floor(Math.random() * 0x100000000)) {
    this.seed = seed >>> 0;
    this.fuel = Config.maxFuel;
    this.fireX = tileCenter(Config.fire.x);
    this.fireY = tileCenter(Config.fire.y);
    this.tiles = generateIsland(this.seed);
  }

  get fireLit() {
    return this.fuel > 0;
  }

  distanceToFire(entity: Point) {
    return Math.hypot(entity.x - this.fireX, entity.y - this.fireY);
  }

  isSolid(x: number, y: number) {
    const tile = this.tiles[y]?.[x];
    if (!tile) return true;
    if (tile.type === Tile.TREE) return tile.active;
    return tile.type !== Tile.GRASS && tile.type !== Tile.SAND;
  }

  blocked(x: number, y: number, half: number) {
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

  // Kiểm tra dọc đường đi để không đánh hoặc chạy xuyên vật cản.
  clearPath(from: Point, to: Point, half = 1, avoidFire = false) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const steps = Math.ceil(Math.hypot(dx, dy) / 4);
    for (let i = 1; i <= steps; i++) {
      const x = from.x + (dx * i) / steps,
        y = from.y + (dy * i) / steps;
      if (this.blocked(x, y, half)) return false;
      if (avoidFire && Math.hypot(x - this.fireX, y - this.fireY) < Config.safeRadius) return false;
    }
    return true;
  }

  move(entity: Point, dx: number, dy: number, half: number) {
    // Kiểm tra riêng từng trục để nhân vật trượt dọc theo vật cản.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12));
    for (let i = 0; i < steps; i++) {
      if (!this.blocked(entity.x + dx / steps, entity.y, half)) entity.x += dx / steps;
      if (!this.blocked(entity.x, entity.y + dy / steps, half)) entity.y += dy / steps;
    }
  }

  deplete(tile: TileState, seconds: number) {
    tile.active = false;
    tile.hits = 0;
    tile.regrowTime = seconds;
    this.changingTiles.add(tile);
  }

  update(seconds: number, hours: number) {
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
