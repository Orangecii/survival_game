import { WorldConfig as Config } from "../config/world.config";
import { addIslands } from "./Islands";
import type { Fire, Structure, Floor } from "../features/building/Structure";
import type { Point } from "../utils/math";
import { Tile, tileCenter, type TileState } from "./Tile";
import { generateCavern } from "./Cavern";
import { grow } from "../features/farming/Farming";
import { generateIsland } from "./TerrainGenerator";

export class World {
  readonly seed: number;
  readonly camp: Fire = {
    x: tileCenter(Config.fire.x),
    y: tileCenter(Config.fire.y),
    fuel: Config.maxFuel,
  };
  readonly fires = new Set<Fire>([this.camp]);
  readonly floors = new Map<number, Floor>();
  floorAt(x: number, y: number) {
    return this.floors.get(y * Config.columns + x);
  }
  sheltered(p: Point) {
    return !!this.floorAt(Math.floor(p.x / Config.tileSize), Math.floor(p.y / Config.tileSize))
      ?.roof;
  }
  onWater(p: Point) {
    return (
      this.tiles[Math.floor(p.y / Config.tileSize)]?.[Math.floor(p.x / Config.tileSize)]?.type ===
      Tile.WATER
    );
  }
  readonly structures = new Map<number, Structure>();
  readonly tiles: TileState[][];
  readonly changingTiles = new Set<TileState>();

  readonly portal: Point;
  constructor(
    seed = Math.floor(Math.random() * 0x100000000),
    readonly cave = false,
  ) {
    this.seed = seed >>> 0;
    this.tiles = cave ? generateCavern(this.seed) : generateIsland(this.seed);
    if (!cave) addIslands(this.tiles);
    if (cave) {
      this.fires.clear();
      this.fuel = 0;
    }
    const y = this.tiles.findIndex((row) => row.some((t) => t.type === Tile.PORTAL));
    this.portal = { x: this.tiles[y].findIndex((t) => t.type === Tile.PORTAL), y };
  }

  get fireX() {
    return this.camp.x;
  }
  set fireX(value: number) {
    this.camp.x = value;
  }
  get fireY() {
    return this.camp.y;
  }
  set fireY(value: number) {
    this.camp.y = value;
  }
  get fuel() {
    return this.camp.fuel;
  }
  set fuel(value: number) {
    this.camp.fuel = value;
  }
  get fireLit() {
    return this.camp.fuel > 0;
  }

  nearestFire(entity: Point, litOnly = true) {
    let nearest: Fire | undefined;
    let distance = Infinity;
    for (const fire of this.fires) {
      if (litOnly && fire.fuel <= 0) continue;
      const d = (entity.x - fire.x) ** 2 + (entity.y - fire.y) ** 2;
      if (d < distance) {
        distance = d;
        nearest = fire;
      }
    }
    return nearest;
  }

  distanceToFire(entity: Point) {
    const fire = this.nearestFire(entity);
    return fire ? Math.hypot(entity.x - fire.x, entity.y - fire.y) : Infinity;
  }

  structureAt(x: number, y: number) {
    if (x < 0 || x >= Config.columns || y < 0 || y >= Config.rows) return;
    return this.structures.get(y * Config.columns + x);
  }

  addStructure(structure: Structure) {
    this.structures.set(structure.y * Config.columns + structure.x, structure);
    if (structure.kind === "fire") this.fires.add(structure.fire);
  }

  removeStructure(structure: Structure) {
    this.structures.delete(structure.y * Config.columns + structure.x);
    if (structure.kind === "fire") this.fires.delete(structure.fire);
  }

  // Cho phép tương tác với chính ô đích, nhưng không xuyên qua ô chắn phía trước.
  canReach(entity: Point, column: number, row: number, sailing = false) {
    const dx = tileCenter(column) - entity.x,
      dy = tileCenter(row) - entity.y;
    const steps = Math.ceil(Math.hypot(dx, dy) / 4);
    let lastX = Math.floor(entity.x / Config.tileSize),
      lastY = Math.floor(entity.y / Config.tileSize);
    for (let i = 1; i <= steps; i++) {
      const x = Math.floor((entity.x + (dx * i) / steps) / Config.tileSize);
      const y = Math.floor((entity.y + (dy * i) / steps) / Config.tileSize);
      if (x === lastX && y === lastY) continue;
      // Không luồn chéo qua góc kín giữa hai ô chắn.
      if (
        x !== lastX &&
        y !== lastY &&
        this.isSolid(x, lastY, sailing) &&
        this.isSolid(lastX, y, sailing)
      )
        return false;
      if (x === column && y === row) return true;
      if (this.isSolid(x, y, sailing)) return false;
      lastX = x;
      lastY = y;
    }
    return true;
  }

  isSolid(x: number, y: number, sailing = false) {
    const tile = this.tiles[y]?.[x];
    if (!tile) return true;
    const structure = this.structureAt(x, y);
    if (structure)
      return structure.kind !== "trap" && (structure.kind !== "gate" || !structure.open);
    if (tile.type === Tile.ISLE || (sailing && tile.type === Tile.WATER)) return false;
    if (tile.type === Tile.TREE) return tile.active;
    return tile.type !== Tile.GRASS && tile.type !== Tile.SAND;
  }

  blocked(x: number, y: number, half: number, sailing = false) {
    const left = Math.floor((x - half) / Config.tileSize);
    const right = Math.floor((x + half) / Config.tileSize);
    const top = Math.floor((y - half) / Config.tileSize);
    const bottom = Math.floor((y + half) / Config.tileSize);
    return (
      this.isSolid(left, top, sailing) ||
      this.isSolid(right, top, sailing) ||
      this.isSolid(left, bottom, sailing) ||
      this.isSolid(right, bottom, sailing)
    );
  }

  // Kiểm tra dọc đường đi để không đánh hoặc chạy xuyên vật cản.
  clearPath(from: Point, to: Point, half = 1, avoidFire = false, overWater = false) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const steps = Math.ceil(Math.hypot(dx, dy) / 4);
    for (let i = 1; i <= steps; i++) {
      const x = from.x + (dx * i) / steps,
        y = from.y + (dy * i) / steps;
      if (this.blocked(x, y, half, overWater)) return false;
      if (avoidFire && this.distanceToFire({ x, y }) < Config.safeRadius) return false;
    }
    return true;
  }

  move(entity: Point, dx: number, dy: number, half: number, sailing = false) {
    // Kiểm tra riêng từng trục để nhân vật trượt dọc theo vật cản.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12));
    for (let i = 0; i < steps; i++) {
      if (!this.blocked(entity.x + dx / steps, entity.y, half, sailing)) entity.x += dx / steps;
      if (!this.blocked(entity.x, entity.y + dy / steps, half, sailing)) entity.y += dy / steps;
    }
  }

  deplete(tile: TileState, seconds: number) {
    tile.active = false;
    tile.hits = 0;
    tile.regrowTime = seconds;
    this.changingTiles.add(tile);
  }

  update(seconds: number, hours: number, rain = false, occupant?: Point) {
    for (const structure of this.structures.values()) {
      if (structure.kind === "plot" || structure.kind === "coop") grow(structure, hours, rain);
    }
    for (const fire of this.fires) fire.fuel = Math.max(0, fire.fuel - hours);
    // Tài nguyên ngoài màn hình vẫn mọc lại mà không phải duyệt cả đảo.
    for (const tile of this.changingTiles) {
      tile.shake = Math.max(0, tile.shake - seconds);
      tile.regrowTime = Math.max(0, tile.regrowTime - seconds);
      if (!tile.active && tile.regrowTime === 0 && tile.type === Tile.TREE && occupant) {
        // Tránh cây mọc đè lên người chơi hoặc chặn điểm quay về từ hang.
        const x = Math.floor(occupant.x / Config.tileSize),
          y = Math.floor(occupant.y / Config.tileSize);
        for (let row = y - 1; row <= y + 1; row++)
          if (this.tiles[row]?.slice(x - 1, x + 2).includes(tile)) tile.regrowTime = 1;
      }
      if (tile.regrowTime === 0) tile.active = true;
      if (tile.active && !tile.shake) this.changingTiles.delete(tile);
    }
  }
}
