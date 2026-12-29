import { test } from "vitest";
import assert from "node:assert/strict";
import { Game } from "../../src/core/Game";
import { Config } from "../../src/config/game.config";
import { Tile } from "../../src/world/Tile";
import { Interactions } from "../../src/features/survival/Interactions";
import { Items } from "../../src/data/items";
import { Crafting } from "../../src/features/crafting/CraftingSystem";
import { placeInFront } from "../fixtures";

test("Không đủ đá hoặc chỗ trống thì chế tạo không làm mất nguyên liệu", () => {
  const game = new Game(5);
  const bag = game.player.inventory;
  bag.exchange({}, { wood: 3 });
  assert.equal(Crafting.craft(game, "pick"), false);
  assert.equal(bag.count("wood"), 3);
  assert.equal(Crafting.craft(game, "unknown"), false);
  bag.exchange({}, { stone: 5, torch: 15 });
  const before = JSON.stringify(bag.slots);
  assert.equal(Crafting.blockedReason(bag, "axe"), "Túi đầy");
  assert.equal(Crafting.craft(game, "axe"), false);
  assert.equal(JSON.stringify(bag.slots), before);
  // Chế cuốc dùng hết gỗ, chính ô gỗ đó sẽ chứa cuốc.
  assert.ok(Crafting.craft(game, "pick"));
  assert.equal(bag.count("pick"), 1);
  assert.equal(bag.count("wood"), 0);
  assert.equal(bag.count("stone"), 3);
});

test("Túi đầy không làm mất lượt thu hoạch, cây hay độ bền", () => {
  const game = new Game(6);
  const bag = game.player.inventory;
  const tile = placeInFront(game, Tile.TREE);
  assert.ok(bag.exchange({}, { axe: 1, wood: 1, torch: 15 }));
  bag.select(1);
  Interactions.interact(game);
  assert.equal(tile.hits, 0);
  assert.equal(tile.active, true);
  assert.equal(bag.count("wood"), 1);
  assert.equal(bag.held?.durability, Items.axe.durability);
  assert.equal(game.world.changingTiles.size, 0);
});

test("Chặt dở rồi dùng rìu chỉ nhận lượng gỗ còn lại và rìu hỏng ở lần cuối", () => {
  const game = new Game(2);
  const bag = game.player.inventory;
  const tile = placeInFront(game, Tile.TREE);
  Interactions.interact(game);
  assert.equal(tile.hits, 1);
  bag.exchange({}, { wood: 1, stone: 2 });
  assert.ok(Crafting.craft(game, "axe"));
  bag.select(bag.slots.findIndex((s) => s?.id === "axe"));
  Interactions.interact(game);
  assert.equal(bag.count("wood"), 2);
  assert.equal(bag.count("fiber"), 1);
  assert.equal(tile.active, false);
  assert.equal(bag.held?.durability, (Items.axe.durability ?? 0) - 1);
  assert.ok(bag.held);
  bag.held.durability = 1;
  game.world.update(90, 90 / Config.secondsPerHour);
  Interactions.interact(game);
  assert.equal(bag.held, null);
  assert.equal(bag.count("wood"), 5);
  assert.equal(bag.count("fiber"), 2);
});

test("Chặt cây, nhặt đá, chế cuốc, đào than rồi làm đuốc", () => {
  const game = new Game(12);
  const bag = game.player.inventory;
  const tile = placeInFront(game, Tile.TREE);
  for (let i = 0; i < 3; i++) Interactions.interact(game);
  game.world.update(90, 90 / Config.secondsPerHour);
  tile.type = Tile.ROCK;
  Interactions.interact(game);
  assert.equal(bag.count("stone"), 2);
  assert.equal(bag.count("coal"), 0);
  assert.ok(Crafting.craft(game, "pick"));
  bag.select(bag.slots.findIndex((s) => s?.id === "pick"));
  Interactions.interact(game);
  assert.equal(bag.count("stone"), 0);
  game.world.update(75, 75 / Config.secondsPerHour);
  Interactions.interact(game);
  assert.equal(bag.count("stone"), 4);
  assert.equal(bag.count("coal"), 1);
  assert.equal(bag.held?.durability, (Items.pick.durability ?? 0) - 1);
  game.world.update(75, 75 / Config.secondsPerHour);
  tile.type = Tile.TREE;
  Interactions.interact(game);
  assert.ok(Crafting.craft(game, "torch"));
  assert.equal(bag.count("coal"), 0);
  assert.equal(bag.count("torch"), 1);
});

test("Băng chỉ tiêu hao khi bị thương, túi chỉ nâng cấp một lần", () => {
  const game = new Game(1);
  const bag = game.player.inventory;
  bag.exchange({}, { herb: 3, fiber: 4, wood: 4 });
  assert.ok(Crafting.craft(game, "bandage"));
  const index = bag.slots.findIndex((s) => s?.id === "bandage");
  Interactions.use(game, index);
  assert.equal(bag.count("bandage"), 1);
  game.player.hp = 87;
  Interactions.use(game, index);
  assert.equal(game.player.hp, 100);
  assert.equal(bag.count("bandage"), 0);
  assert.ok(Crafting.craft(game, "rope"));
  assert.ok(Crafting.craft(game, "rope"));
  assert.ok(Crafting.craft(game, "pack"));
  assert.equal(bag.slots.length, 24);
  assert.equal(bag.count("rope"), 0);
  bag.exchange({}, { rope: 2 });
  assert.equal(Crafting.craft(game, "pack"), false);
  assert.equal(bag.count("rope"), 2);
  assert.equal(bag.slots.length, 24);
});

test("Mở túi dừng thế giới, kết thúc ván không cho dùng hay chế tạo", () => {
  const game = new Game(24);
  game.paused = true;
  const bag = game.player.inventory;
  bag.exchange({}, { wood: 2, stone: 2 });
  placeInFront(game, Tile.BUSH);
  const before = JSON.stringify(game);
  game.update(30, { x: 1, y: 0, sprint: true });
  Interactions.interact(game);
  Interactions.eat(game);
  assert.equal(JSON.stringify(game), before);
  game.paused = false;
  game.player.hp = 0;
  Interactions.use(game, 0);
  assert.equal(bag.count("food"), 1);
  assert.equal(Crafting.craft(game, "axe"), false);
});

test("Thông báo nâng cấp túi chỉ phát một lần khi đã thêm đủ ô", () => {
  const game = new Game(42);
  const bag = game.player.inventory;
  bag.exchange({}, { wood: 2, rope: 2 });
  const sizes: number[] = [];
  bag.changed.subscribe(() => sizes.push(bag.slots.length));
  assert.ok(Crafting.craft(game, "pack"));
  assert.equal(Crafting.craft(game, "pack"), false);
  assert.deepEqual(sizes, [24]);
});
