import { test } from "vitest";
import assert from "node:assert/strict";
import { Game } from "../../src/core/Game";
import { Config } from "../../src/config/game.config";
import { Tile, type TileType } from "../../src/world/Tile";

test("Các mã khác nhau thay đổi cả đường bờ và cụm tài nguyên", () => {
  const a = new Game(42).world.tiles.flat();
  const b = new Game(123).world.tiles.flat();
  assert.ok(a.length >= 10000);
  const changes = (type: TileType) =>
    a.filter((tile, i) => (tile.type === type) !== (b[i].type === type)).length;
  assert.ok(changes(Tile.WATER) > 500);
  assert.ok(changes(Tile.TREE) > 500);
});

test("Đi được từ trại tới mọi vùng đất trống, đủ tài nguyên gần điểm đầu", () => {
  const { columns, rows, spawn, fire } = Config;
  for (const seed of [0, 1, 2, 17, 42, 256, 2026, 0xffffffff]) {
    const { world, player } = new Game(seed);
    assert.equal(world.blocked(player.x, player.y, Config.playerHalfSize), false);
    assert.equal(world.tiles[fire.y][fire.x].type, Tile.FIRE);
    const seen = new Set([spawn.y * columns + spawn.x]);
    const queue = [[spawn.x, spawn.y, 0]];
    const nearby = new Set();
    for (let i = 0; i < queue.length; i++) {
      const [x, y, distance] = queue[i];
      assert.ok(x > 0 && y > 0 && x < columns - 1 && y < rows - 1);
      for (const [nx, ny] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        if (world.isSolid(nx, ny)) {
          if (distance <= 7) nearby.add(world.tiles[ny][nx].type);
          continue;
        }
        const index = ny * columns + nx;
        if (seen.has(index)) continue;
        seen.add(index);
        queue.push([nx, ny, distance + 1]);
      }
    }
    for (const type of [Tile.TREE, Tile.BUSH, Tile.FIRE, Tile.WATER, Tile.ROCK]) {
      assert.ok(nearby.has(type), "Thiếu tài nguyên " + type + " trên đảo " + seed);
    }
    const open = world.tiles.flat().filter((t) => t.type === Tile.GRASS || t.type === Tile.SAND);
    assert.equal(seen.size, open.length, "Đảo " + seed);
  }
});
