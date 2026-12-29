import { test } from "vitest";
import assert from "node:assert/strict";
import { Game } from "../../src/core/Game";
import { Config } from "../../src/config/game.config";
import { Camera } from "../../src/rendering/Camera";

test("Camera bám mượt theo thời gian và chỉ duyệt ô trong vùng nhìn cộng biên", () => {
  const player = new Game(3).player;
  const a = new Camera(player),
    b = new Camera(player);
  assert.equal(a.x, player.x - Config.viewWidth / 2);
  assert.equal(a.y, player.y - Config.viewHeight / 2);
  const start = a.x;
  player.x += 120;
  player.y -= 50;
  a.follow(player, 0.05);
  b.follow(player, 0.025);
  b.follow(player, 0.025);
  assert.ok(a.x > start && a.x < start + 120);
  assert.equal(a.x, b.x);
  assert.equal(a.y, b.y);
  const { left, right, top, bottom } = a.visibleTiles();
  assert.ok(right - left <= Math.ceil(Config.viewWidth / Config.tileSize) + 3);
  assert.ok(bottom - top <= Math.ceil(Config.viewHeight / Config.tileSize) + 3);
  assert.ok(left * Config.tileSize <= a.x && right * Config.tileSize >= a.x + Config.viewWidth);
  assert.ok(top * Config.tileSize <= a.y && bottom * Config.tileSize >= a.y + Config.viewHeight);
});

test("Camera không vượt biên ở bốn góc", () => {
  const { columns, rows, tileSize, viewWidth, viewHeight } = Config;
  for (const x of [0, columns * tileSize]) {
    for (const y of [0, rows * tileSize]) {
      const camera = new Camera({ x, y });
      assert.equal(camera.x, x ? x - viewWidth : 0);
      assert.equal(camera.y, y ? y - viewHeight : 0);
      const { left, right, top, bottom } = camera.visibleTiles();
      assert.ok(left >= 0 && top >= 0 && right <= columns && bottom <= rows);
    }
  }
});
