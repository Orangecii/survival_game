import { test, expect } from "vitest";
import { Config } from "../../src/config/game.config";
import { Game } from "../../src/core/Game";
import { createAnimal } from "../../src/features/enemies/Animal";
import { buildingInFront } from "../../src/features/building/BuildingSystem";
import { Interactions } from "../../src/features/survival/Interactions";
import { Tile, tileCenter } from "../../src/world/Tile";
import { findPath } from "../../src/world/Pathfinding";
import { idle, placeInFront } from "../fixtures";

function start() {
  const game = new Game(1234);
  game.enemies.wildlifeTimer = 60;
  game.enemies.wolfTimer = 60;
  const bag = game.player.inventory;
  const cell = buildingInFront(game);
  const build = game.building;
  const world = game.world;
  return { game, bag, cell, build, world };
}

test("Không trừ vật liệu khi thiếu, ngoài tầm, sai nền, tạm dừng hoặc chồng lên người và đồ", () => {
  const { game, bag, cell, build, world } = start();
  build.mode = "wall";
  expect(build.confirm(game, cell)).toBe(false);
  bag.exchange({}, { wood: 4 });
  for (const type of [Tile.WATER, Tile.BUSH, Tile.TREE, Tile.FIRE, Tile.ROCK]) {
    placeInFront(game, type);
    expect(build.confirm(game, cell)).toBe(false);
  }
  placeInFront(game, Tile.GRASS);
  expect(build.confirm(game, Config.spawn)).toBe(false);
  expect(build.confirm(game, { x: cell.x + 6, y: cell.y })).toBe(false);
  const at = { x: tileCenter(cell.x), y: tileCenter(cell.y) };
  game.enemies.animals.push(createAnimal("rabbit", at.x, at.y));
  expect(build.confirm(game, cell)).toBe(false);
  game.enemies.animals = [];
  game.combat.drops.push({ ...at, loot: { hide: 1 } });
  expect(build.confirm(game, cell)).toBe(false);
  game.combat.drops = [];
  game.paused = true;
  expect(build.confirm(game, cell)).toBe(false);
  game.paused = false;
  game.player.hp = 0;
  expect(build.confirm(game, cell)).toBe(false);
  expect(world.structures.size).toBe(0);
  expect(bag.count("wood")).toBe(4);
});

test("Không xây sát mép va chạm hoặc luồn qua góc tường kín", () => {
  const { game, bag, cell, build, world } = start();
  bag.exchange({}, { wood: 6 });
  build.mode = "wall";
  const p = game.player;
  p.y = cell.y * Config.tileSize - Config.playerHalfSize;
  expect(build.confirm(game, cell)).toBe(false);
  expect(world.blocked(p.x, p.y, Config.playerHalfSize)).toBe(false);
  p.y = tileCenter(Config.spawn.y);
  expect(build.confirm(game, cell)).toBe(true);
  expect(build.confirm(game, { x: cell.x + 1, y: cell.y - 1 })).toBe(true);
  expect(build.confirm(game, { x: cell.x + 1, y: cell.y })).toBe(false);
  expect(bag.count("wood")).toBe(2);
});

test("Tường chặn va chạm, tầm bắn và xây xuyên tường, A* đi vòng. Tháo trả vật liệu đúng một lần", () => {
  const { game, bag, cell, build, world } = start();
  bag.exchange({}, { wood: 5 });
  build.mode = "wall";
  expect(build.confirm(game, cell)).toBe(true);
  expect(build.confirm(game, cell)).toBe(false);
  const behind = { x: cell.x, y: cell.y + 1 };
  const goal = { x: tileCenter(behind.x), y: tileCenter(behind.y) };
  expect(build.confirm(game, behind)).toBe(false);
  expect(bag.count("wood")).toBe(3);
  expect(world.isSolid(cell.x, cell.y)).toBe(true);
  expect(world.clearPath(game.player, goal)).toBe(false);
  expect(findPath(world, game.player, goal).length).toBeGreaterThan(3);
  game.combat.arrows.push({ x: game.player.x, y: game.player.y, dx: 0, dy: 1, range: 100 });
  game.combat.update(game, 0.25);
  expect(game.combat.arrows).toHaveLength(0);
  build.mode = "remove";
  expect(build.confirm(game, Config.fire)).toBe(false);
  expect(build.confirm(game, cell)).toBe(true);
  expect(build.confirm(game, cell)).toBe(false);
  expect(bag.count("wood")).toBe(5);
  expect(world.clearPath(game.player, goal)).toBe(true);
});

test("Cổng mở cho đi qua và không đóng đè lên người hoặc thú", () => {
  const { game, bag, cell, build, world } = start();
  bag.exchange({}, { wood: 2, fiber: 1 });
  build.mode = "gate";
  expect(build.confirm(game, cell)).toBe(true);
  build.mode = null;
  Interactions.interact(game);
  expect(world.isSolid(cell.x, cell.y)).toBe(false);
  game.player.y += Config.tileSize;
  Interactions.interact(game);
  expect(world.isSolid(cell.x, cell.y)).toBe(false);
  game.enemies.animals.push(createAnimal("boar", game.player.x, game.player.y));
  game.player.y -= Config.tileSize;
  Interactions.interact(game);
  expect(world.isSolid(cell.x, cell.y)).toBe(false);
  game.enemies.animals = [];
  Interactions.interact(game);
  expect(world.isSolid(cell.x, cell.y)).toBe(true);
});

test("Rương giữ độ bền, chặn tháo khi còn đồ và khi túi không chứa đủ vật liệu trả lại", () => {
  const { game, bag, cell, build } = start();
  bag.exchange({}, { wood: 3, fiber: 1, axe: 1 });
  build.mode = "chest";
  expect(build.confirm(game, cell)).toBe(true);
  build.mode = null;
  const chest = Interactions.interact(game);
  if (!chest) throw Error("Không mở được rương");
  expect(chest.slots).toHaveLength(12);
  expect(chest.count("food")).toBe(0);
  const index = bag.slots.findIndex((s) => s?.id === "axe");
  bag.wearTool(index);
  expect(bag.transferTo(index, chest)).toBe(true);
  expect(chest.slots[0]?.durability).toBe(11);
  build.mode = "remove";
  expect(build.confirm(game, cell)).toBe(false);
  expect(chest.transferTo(0, bag)).toBe(true);
  expect(bag.slots.find((s) => s?.id === "axe")?.durability).toBe(11);
  bag.exchange({}, { torch: 16 });
  expect(build.confirm(game, cell)).toBe(false);
  expect(game.world.structures.size).toBe(1);
  bag.exchange({ torch: 2 }, {});
  expect(build.confirm(game, cell)).toBe(true);
  expect(bag.count("wood")).toBe(3);
  expect(bag.count("fiber")).toBe(1);
});

test("Bếp mới có nhiên liệu riêng, hồi sức, nướng thịt và xua sói khi trại chính đã tắt", () => {
  const { game, bag, cell, build, world } = start();
  world.fuel = 0;
  game.time = 21;
  game.player.energy = 50;
  bag.exchange({}, { wood: 2, stone: 2, meat: 1 });
  build.mode = "fire";
  expect(build.confirm(game, cell)).toBe(true);
  build.mode = null;
  expect(world.distanceToFire(game.player)).toBe(Infinity);
  Interactions.interact(game);
  expect(world.fuel).toBe(0);
  expect(world.distanceToFire(game.player)).toBe(Config.tileSize);
  const wolf = createAnimal("wolf", game.player.x + 20, game.player.y);
  wolf.warning = 0.2;
  game.enemies.animals.push(wolf);
  game.update(Config.secondsPerHour, idle);
  expect(wolf.warning).toBe(0);
  expect(game.player.energy).toBe(55.5);
  expect(world.nearestFire(game.player)?.fuel).toBe(3);
  bag.select(bag.slots.findIndex((s) => s?.id === "meat"));
  Interactions.interact(game);
  expect(bag.count("roast")).toBe(1);
  world.update(12, 3);
  expect(world.distanceToFire(game.player)).toBe(Infinity);
  build.mode = "remove";
  expect(build.confirm(game, cell)).toBe(true);
  expect(world.fires.size).toBe(1);
});

test("Lều chỉ tiêu hao thức ăn và nước khi nghỉ thành công", () => {
  const { game, bag, cell, build } = start();
  bag.exchange({}, { wood: 4, rope: 1 });
  build.mode = "tent";
  expect(build.confirm(game, cell)).toBe(true);
  build.mode = null;
  Interactions.interact(game);
  expect(game.player.hunger).toBe(100);
  game.player.energy = 99.9;
  Interactions.interact(game);
  expect(game.player.hunger).toBe(100);
  expect(game.player.thirst).toBe(100);
  game.player.energy = 45;
  Interactions.interact(game);
  expect(game.player.energy).toBe(80);
  expect(game.player.hunger).toBe(92);
  expect(game.player.thirst).toBe(92);
  game.player.thirst = 8;
  Interactions.interact(game);
  expect(game.player.energy).toBe(80);
  expect(new Game(1234).world.structures.size).toBe(0);
});
