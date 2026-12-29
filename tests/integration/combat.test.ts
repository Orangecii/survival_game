import { test } from "vitest";
import assert from "node:assert/strict";
import { Game } from "../../src/core/Game";
import { Config } from "../../src/config/game.config";
import { Tile } from "../../src/world/Tile";
import { Interactions } from "../../src/features/survival/Interactions";
import { Crafting } from "../../src/features/crafting/CraftingSystem";
import { createAnimal } from "../../src/features/enemies/Animal";
import { type AnimalKind } from "../../src/data/enemies";
import { findPath } from "../../src/world/Pathfinding";
import { idle, placeInFront } from "../fixtures";

// Khoảng trống có kiểm soát cho kiểm thử va chạm, không phụ thuộc địa hình ngẫu nhiên.
function arena() {
  const game = new Game(7);
  game.enemies.wildlifeTimer = 60;
  game.enemies.wolfTimer = 60;
  game.world.fuel = 0;
  game.time = 21;
  game.player.hunger = 40;
  const { x, y } = Config.spawn;
  for (let j = y - 6; j <= y + 6; j++) {
    for (let i = x - 6; i <= x + 6; i++) game.world.tiles[j][i].type = Tile.GRASS;
  }
  return game;
}

function nearby(game: Game, kind: AnimalKind, dx: number, dy = 0) {
  const a = createAnimal(kind, game.player.x + dx, game.player.y + dy);
  game.enemies.animals.push(a);
  return a;
}

function frames(game: Game, n: number) {
  for (let i = 0; i < n; i++) game.update(0.05, idle);
}

test("Thỏ chạy xa người, lợn rừng chỉ đuổi khi phát hiện hoặc bị tấn công", () => {
  const game = arena();
  const rabbit = nearby(game, "rabbit", -50);
  const boar = nearby(game, "boar", 115);
  frames(game, 3);
  assert.equal(rabbit.state, "flee");
  assert.ok(game.player.x - rabbit.x > 50);
  assert.equal(boar.state, "roam");
  game.combat.damage(game, boar, 5, 1, 0);
  frames(game, 6);
  assert.equal(boar.state, "chase");
  assert.ok(createAnimal("wolf", 0, 0, 5).hp > createAnimal("wolf", 0, 0, 1).hp);
});

test("A* đưa sói đi vòng qua hồ mà không đi xuyên ô cấm", () => {
  const game = arena();
  const wolf = nearby(game, "wolf", 128);
  const { x, y } = Config.spawn;
  for (let i = -2; i <= 2; i++) game.world.tiles[y + i][x + 2].type = Tile.WATER;
  const path = findPath(game.world, wolf, game.player);
  assert.ok(path.length >= 11);
  let detour = 0;
  for (let i = 0; i < 140 && wolf.warning === 0; i++) {
    frames(game, 1);
    assert.equal(game.world.blocked(wolf.x, wolf.y, wolf.half), false);
    detour = Math.max(detour, Math.abs(wolf.y - game.player.y));
  }
  assert.ok(detour >= 88);
  assert.ok(wolf.warning > 0);
});

test("Lửa chặn cú cắn đang chuẩn bị, sói bỏ chạy khỏi trại", () => {
  const game = arena();
  const wolf = nearby(game, "wolf", -18);
  frames(game, 1);
  assert.ok(wolf.warning > 0);
  game.world.fuel = 4;
  frames(game, 12);
  assert.equal(game.player.hp, 100);
  assert.equal(wolf.warning, 0);
  assert.ok(game.world.distanceToFire(wolf) > Config.safeRadius);
});

test("Giáo đánh đúng tầm, có hồi chiêu và không gây sát thương qua đá", () => {
  const game = arena(),
    bag = game.player.inventory;
  bag.exchange({}, { wood: 3, stone: 1 });
  assert.ok(Crafting.craft(game, "spear"));
  bag.select(1);
  const wolf = nearby(game, "wolf", 60);
  const block = game.world.tiles[Config.spawn.y][Config.spawn.x + 1];
  block.type = Tile.ROCK;
  game.combat.attack(game, wolf);
  assert.equal(wolf.hp, 48);
  assert.equal(bag.held?.durability, 24);
  block.type = Tile.GRASS;
  game.combat.update(game, 0.5);
  game.combat.attack(game);
  game.combat.attack(game);
  assert.equal(wolf.hp, 22);
  assert.equal(bag.held?.durability, 23);
  game.combat.update(game, 0.5);
  game.combat.attack(game);
  assert.equal(wolf.hp, 22);
});

test("Cung cần tên, mỗi lần chế cho 5 mũi và đường bay bị cây chặn", () => {
  const game = arena(),
    bag = game.player.inventory;
  bag.exchange({}, { wood: 4, rope: 2, stone: 1 });
  assert.ok(Crafting.craft(game, "bow"));
  bag.select(bag.slots.findIndex((s) => s?.id === "bow"));
  const wolf = nearby(game, "wolf", 125);
  game.combat.attack(game);
  assert.equal(game.combat.arrows.length, 0);
  assert.equal(bag.held?.durability, 32);
  assert.ok(Crafting.craft(game, "arrow"));
  assert.equal(bag.count("arrow"), 5);
  const tile = game.world.tiles[Config.spawn.y][Config.spawn.x + 2];
  tile.type = Tile.TREE;
  game.combat.attack(game, wolf);
  game.combat.update(game, 0.7);
  assert.equal(wolf.hp, 48);
  assert.equal(game.combat.arrows.length, 0);
  tile.type = Tile.GRASS;
  game.combat.attack(game, wolf);
  game.combat.update(game, 0.4);
  assert.equal(wolf.hp, 16);
  assert.equal(bag.count("arrow"), 3);
  assert.equal(bag.held?.durability, 30);
});

test("Né tốn năng lượng, chặn đòn và không vượt chướng ngại", () => {
  const game = arena(),
    before = game.player.x;
  const wolf = nearby(game, "wolf", -20);
  game.world.tiles[Config.spawn.y][Config.spawn.x + 1].type = Tile.ROCK;
  game.combat.dodge(game, { x: 1, y: 0 });
  game.combat.dodge(game, { x: -1, y: 0 });
  assert.equal(game.player.energy, 94);
  game.combat.bite(game, wolf);
  assert.equal(game.player.hp, 100);
  frames(game, 5);
  assert.ok(game.player.x - before <= 8);
  assert.equal(game.world.blocked(game.player.x, game.player.y, 8), false);
  game.combat.bite(game, wolf);
  assert.equal(game.player.hp, 85);
});

test("Giáp tự mặc, không cộng dồn và chỉ mòn khi trúng đòn", () => {
  const game = arena(),
    bag = game.player.inventory;
  bag.exchange({}, { hide: 6, rope: 2 });
  assert.ok(Crafting.craft(game, "armor"));
  assert.ok(Crafting.craft(game, "armor"));
  const wolf = nearby(game, "wolf", 22);
  game.combat.bite(game, wolf);
  game.combat.bite(game, wolf);
  assert.equal(game.player.hp, 91);
  assert.equal(
    bag.slots.filter((s) => s?.id === "armor").reduce((sum, s) => sum + (s?.durability ?? 0), 0),
    31,
  );
});

test("Thịt và da chờ trên đất khi đầy túi, thịt chỉ nướng được khi có lửa", () => {
  const game = arena(),
    bag = game.player.inventory;
  const rabbit = nearby(game, "rabbit", 18);
  game.combat.attack(game);
  game.combat.update(game, 0.5);
  game.combat.attack(game);
  assert.equal(rabbit.hp, 0);
  assert.equal(game.combat.drops.length, 1);
  bag.exchange({}, { torch: 17 });
  Interactions.interact(game);
  assert.equal(game.combat.drops.length, 1);
  bag.removeOne(1);
  bag.removeOne(2);
  Interactions.interact(game);
  assert.equal(game.combat.drops.length, 0);
  assert.equal(bag.count("hide"), 1);
  bag.select(1);
  placeInFront(game, Tile.FIRE);
  Interactions.interact(game);
  assert.equal(bag.count("meat"), 1);
  game.world.fuel = 1;
  Interactions.interact(game);
  assert.equal(bag.count("meat"), 0);
  assert.equal(bag.count("roast"), 1);
  Interactions.use(game, 1);
  assert.equal(game.player.hunger, 90);
});

test("Mở túi đóng băng tên và hồi chiêu, không đánh hoặc né sau khi chết", () => {
  const game = arena(),
    bag = game.player.inventory;
  bag.exchange({}, { bow: 1, arrow: 3 });
  bag.select(1);
  nearby(game, "boar", 105);
  game.combat.attack(game);
  game.paused = true;
  const before = JSON.stringify(game.combat);
  frames(game, 20);
  game.combat.dodge(game, idle);
  assert.equal(JSON.stringify(game.combat), before);
  game.paused = false;
  game.player.hp = 0;
  game.combat.cooldown = 0;
  game.combat.attack(game);
  game.combat.dodge(game, idle);
  assert.equal(game.combat.dashing, 0);
  assert.equal(bag.count("arrow"), 2);
});

test("Sói đi vòng qua vùng lửa khi truy đuổi người ở phía bên kia", () => {
  const game = arena();
  const world = game.world;
  const { x, y } = Config.spawn;
  world.fireX = game.player.x;
  world.fireY = game.player.y;
  for (let dy = -7; dy <= 7; dy++)
    for (let dx = -7; dx <= 7; dx++) world.tiles[y + dy][x + dx].type = Tile.GRASS;
  world.fuel = 12;
  const wolf = nearby(game, "wolf", 180);
  game.player.x -= 180;
  for (let i = 0; i < 220 && !wolf.warning; i++) {
    frames(game, 1);
    assert.ok(world.distanceToFire(wolf) >= Config.safeRadius);
  }
  assert.ok(wolf.warning > 0);
});
