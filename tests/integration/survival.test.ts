import { test } from "vitest";
import assert from "node:assert/strict";
import { Game } from "../../src/core/Game";
import { Config } from "../../src/config/game.config";
import { Tile } from "../../src/world/Tile";
import { Interactions } from "../../src/features/survival/Interactions";
import { createAnimal } from "../../src/features/enemies/Animal";
import { idle, placeInFront } from "../fixtures";

test("Cùng mã đảo cho cùng bản đồ với trạng thái độc lập", () => {
  const first = new Game(0);
  const second = new Game(0);
  assert.deepEqual(first.world.tiles, second.world.tiles);
  assert.equal(first.world.seed, 0);
  first.player.inventory.removeOne(0);
  first.world.tiles[0][0].active = false;
  assert.equal(second.player.inventory.count("food"), 1);
  assert.equal(second.world.tiles[0][0].active, true);
  assert.equal(second.day, 1);
  assert.equal(second.hour, 6);
});

test("Chạy chéo giữ đúng tốc độ và không xuyên vật cản", () => {
  const game = new Game();
  const { player } = game;
  const { x, y } = player;
  game.update(0.05, { x: 1, y: 1, sprint: true });
  assert.ok(Math.abs(Math.hypot(player.x - x, player.y - y) - 8.4) < 1e-9);
  placeInFront(game, Tile.ROCK);
  const before = player.y;
  game.update(0.05, { x: 0, y: 1, sprint: false });
  assert.equal(player.y, before);
});

test("Ba lần chặt cho ba gỗ, gốc cây đi qua được tới khi cây mọc lại", () => {
  const game = new Game();
  const tile = placeInFront(game, Tile.TREE);
  const blocked = () => game.world.isSolid(Config.spawn.x, Config.spawn.y + 1);
  assert.ok(blocked());
  for (let i = 0; i < 3; i++) Interactions.interact(game);
  assert.equal(game.player.inventory.count("wood"), 3);
  assert.equal(tile.active, false);
  assert.equal(blocked(), false);
  game.world.update(90, 90 / Config.secondsPerHour);
  assert.ok(blocked());
});

test("Hái quả, ăn và uống tuân theo giới hạn chỉ số và thời gian chờ", () => {
  const game = new Game();
  const { player } = game;
  const bush = placeInFront(game, Tile.BUSH);
  Interactions.interact(game);
  Interactions.interact(game);
  assert.equal(player.inventory.count("food"), 3);
  Interactions.eat(game);
  assert.equal(player.inventory.count("food"), 2);
  assert.equal(player.hunger, 100);
  game.world.update(45, 45 / Config.secondsPerHour);
  assert.equal(bush.active, true);
  placeInFront(game, Tile.WATER);
  player.thirst = 50;
  Interactions.interact(game);
  Interactions.interact(game);
  assert.equal(player.thirst, 72);
});

test("Một gỗ thêm bốn giờ lửa, đứng gần lửa hồi năng lượng", () => {
  const game = new Game();
  game.world.fuel = 0;
  game.player.inventory.exchange({}, { wood: 1 });
  game.player.energy = 50;
  game.player.x = game.world.fireX - Config.tileSize;
  game.player.dir = { x: 1, y: 0 };
  Interactions.interact(game);
  assert.equal(game.world.fuel, 4);
  assert.equal(game.player.inventory.count("wood"), 0);
  game.update(Config.secondsPerHour, idle);
  assert.equal(game.hour, 7);
  assert.equal(game.world.fuel, 3);
  assert.equal(game.player.energy, 55.5);
});

test("Sói cắn ban đêm, biến mất lúc bình minh", () => {
  const game = new Game();
  game.time = 21;
  game.world.fuel = 0;
  game.player.hunger = 40;
  game.enemies.animals.push(createAnimal("wolf", game.player.x + 18, game.player.y));
  game.update(0.05, idle);
  assert.equal(game.player.hp, 100);
  assert.ok(game.enemies.animals[0].warning > 0);
  for (let i = 0; i < 8; i++) game.update(0.05, idle);
  assert.equal(game.player.hp, 85);
  game.time = 30;
  game.update(0.05, idle);
  assert.equal(game.day, 2);
  assert.ok(!game.enemies.animals.some((a) => a.kind === "wolf"));
});

test("Hết máu thì thời gian dừng và không thể dùng đồ", () => {
  const game = new Game();
  game.player.hp = 1;
  game.player.thirst = 0;
  game.update(Config.secondsPerHour, idle);
  assert.ok(game.dead);
  const time = game.time;
  game.update(1, idle);
  Interactions.eat(game);
  assert.equal(game.time, time);
  assert.equal(game.player.inventory.count("food"), 1);
});

test("Kết thúc ván chỉ thông báo một lần và không ảnh hưởng tới ván mới", () => {
  const game = new Game(8);
  const nextGame = new Game(8);
  let ended = 0;
  game.ended.subscribe(() => {
    assert.equal(game.player.hp, 0);
    ended++;
  });
  game.player.hp = 1;
  game.player.thirst = 0;
  game.update(Config.secondsPerHour, idle);
  game.update(Config.secondsPerHour, idle);
  assert.equal(ended, 1);
  assert.equal(nextGame.dead, false);
});
