import { expect, test } from "vitest";
import { Config } from "../../src/config/game.config";
import { Game } from "../../src/core/Game";
import { buildingInFront } from "../../src/features/building/BuildingSystem";
import { createAnimal } from "../../src/features/enemies/Animal";
import { skyAt, biomeAt } from "../../src/features/environment/Environment";
import { Interactions } from "../../src/features/survival/Interactions";
import { updateSurvival } from "../../src/features/survival/SurvivalSystem";
import { Crafting } from "../../src/features/crafting/CraftingSystem";
import { Tile, tileCenter } from "../../src/world/Tile";
import { decodeGame, encodeGame } from "../../src/features/save/SaveGame";
import { quests } from "../../src/features/progress/Progress";
import { idle } from "../fixtures";

function build(game: Game, kind: "plot" | "coop") {
  game.building.mode = kind;
  const point = buildingInFront(game);
  expect(game.building.confirm(game, point)).toBe(true);
  game.building.mode = null;
  return game.world.structureAt(point.x, point.y);
}
test("Canh tác từ hạt tới trứng, thu hoạch khi đầy túi không mất sản phẩm", () => {
  const g = new Game(1),
    bag = g.player.inventory;
  bag.exchange({}, { wood: 4, fiber: 3 });
  const plot = build(g, "plot");
  Interactions.interact(g);
  expect(plot).toMatchObject({ stage: "dry" });
  expect(bag.count("food")).toBe(0);
  g.player.thirst = 6;
  Interactions.interact(g);
  expect(plot).toMatchObject({ stage: "dry" });
  g.player.thirst = 90;
  Interactions.interact(g);
  expect(g.player.thirst).toBe(84);
  g.paused = true;
  g.update(24, idle);
  expect(plot).toMatchObject({ hours: 0 });
  g.paused = false;
  g.world.update(24, 6);
  expect(plot).toMatchObject({ stage: "ready" });
  expect(bag.exchange({}, { torch: 16 })).toBe(true);
  Interactions.interact(g);
  expect(plot).toMatchObject({ stage: "ready" });
  g.building.mode = "remove";
  expect(g.building.confirm(g, buildingInFront(g))).toBe(false);
  g.building.mode = null;
  bag.exchange({ torch: 2 }, {});
  Interactions.interact(g);
  expect(bag.count("corn")).toBe(3);
  g.player.dir = { x: 1, y: 0 };
  const coop = build(g, "coop");
  Interactions.interact(g);
  expect(bag.count("corn")).toBe(2);
  expect(coop).toMatchObject({ stage: "growing" });
  g.world.update(24, 6);
  Interactions.interact(g);
  expect(bag.count("egg")).toBe(2);
  expect(g.discoveries.badges.has("farmer")).toBe(true);
  expect([...g.progress.done]).toEqual(["crop", "eggs"]);
});
test("Mưa tưới luống, nắng gắt và đồi khô làm tăng mất nước", () => {
  const g = new Game(1);
  expect(skyAt(12, 1)).toBe("rain");
  expect(skyAt(12, 0)).toBe("heat");
  expect(skyAt(18, 1)).toBe("fog");
  g.player.inventory.exchange({}, { wood: 1, fiber: 1 });
  const plot = build(g, "plot");
  Interactions.interact(g);
  g.time = 12;
  g.update(0.05, idle);
  expect(plot).toMatchObject({ stage: "growing" });
  const p = g.player;
  p.thirst = 100;
  updateSurvival(p, g.world, false, 1, "rain");
  expect(p.thirst).toBe(97);
  p.y = tileCenter(84);
  expect(biomeAt(64, 84)).toBe("dry");
  updateSurvival(p, g.world, false, 1, "heat");
  expect(p.thirst).toBe(90);
  expect(biomeAt(64, 44)).toBe("pine");
  expect(biomeAt(44, 64)).toBe("grove");
});

test("Cửa hang có thể tiếp cận, các vỉa quặng và Hộ vệ đều có lối tới", () => {
  for (const seed of [0, 1, 17, 42, 2026, 1234, 0xffffffff]) {
    const g = new Game(seed);
    for (const cave of [false, true]) {
      const w = g.world;
      const start = { x: Math.floor(g.player.x / 32), y: Math.floor(g.player.y / 32) };
      const queue = [start],
        seen = new Set<number>(),
        found = new Set<number>();
      for (const { x, y } of queue) {
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const a = x + dx,
            b = y + dy,
            key = a + b * Config.columns;
          if (seen.has(key)) continue;
          seen.add(key);
          if (!w.isSolid(a, b)) queue.push({ x: a, y: b });
          else found.add(key);
        }
      }
      const portal = w.portal.x + w.portal.y * Config.columns;
      expect(found.has(portal)).toBe(true);
      if (!cave) {
        const pos = queue.find(
          (p) => Math.abs(p.x - w.portal.x) + Math.abs(p.y - w.portal.y) === 1,
        )!;
        g.player.x = tileCenter(pos.x);
        g.player.y = tileCenter(pos.y);
        g.player.dir = { x: w.portal.x - pos.x, y: w.portal.y - pos.y };
        Interactions.interact(g);
        expect(g.world.cave).toBe(true);
      } else {
        expect(seen.has(75 + 64 * 128)).toBe(true);
        w.tiles.flat().forEach((t, i) => {
          if (t.type === Tile.IRON || t.type === Tile.CRYSTAL) expect(found.has(i)).toBe(true);
        });
        expect(g.enemies.animals.map((a) => a.kind)).toEqual(["bat", "bat", "guardian"]);
        g.player.dir = { x: -1, y: 0 };
        Interactions.interact(g);
        expect(g.world.cave).toBe(false);
      }
    }
  }
});

test("Khai thác cần cuốc, kiếm đánh nhiều mục tiêu một lần mòn, Hộ vệ không bị ngắt đòn", () => {
  const g = new Game(42),
    p = g.player,
    bag = p.inventory;
  g.travel();
  const ore = g.world.tiles.flat().filter((t) => t.type === Tile.IRON);
  Interactions.mine(g, ore[0]);
  expect(ore[0].active).toBe(true);
  bag.exchange({ food: 1 }, { pick: 1, coal: 1, wood: 1 });
  Interactions.mine(g, ore[0]);
  Interactions.mine(g, ore[1]);
  expect(bag.held?.durability).toBe(10);
  expect(Crafting.craft(g, "sword")).toBe(true);
  bag.select(bag.slots.findIndex((s) => s?.id === "sword"));
  const boss = createAnimal("guardian", p.x + 44, p.y);
  const bat = createAnimal("bat", p.x + 26, p.y + 6);
  g.enemies.animals = [boss, bat];
  g.enemies.act(g, boss, 0.05);
  expect(boss.warning).toBeGreaterThan(0);
  g.combat.attack(g);
  expect(boss.hp).toBe(147);
  expect(bat.hp).toBe(0);
  expect(boss.warning).toBeGreaterThan(0);
  expect(bag.held?.durability).toBe(47);
  g.enemies.act(g, boss, 1);
  expect(p.hp).toBe(76);
  g.combat.damage(g, boss, 200, 1, 0);
  expect(g.progress.done.has("guardian")).toBe(true);
  expect(g.combat.drops.at(-1)?.loot.crystal).toBe(3);
  g.travel();
  g.travel();
  expect(g.enemies.animals.some((a) => a.hp > 0)).toBe(false);
});

test("Đèn hiệu cần đủ nhiệm vụ và lửa trại, ván hoàn thành vẫn tiếp tục được", () => {
  const g = new Game(3);
  const p = g.player;
  p.x = g.world.fireX - 32;
  p.dir = { x: 1, y: 0 };
  p.inventory.exchange({ food: 1 }, { iron: 2, wood: 3, crystal: 3 });
  expect(Crafting.craft(g, "beacon")).toBe(true);
  Interactions.interact(g);
  expect(p.inventory.count("beacon")).toBe(1);
  for (const q of quests.slice(0, -1)) g.progress.mark(g, q.id);
  g.world.fuel = 0;
  Interactions.interact(g);
  expect(g.progress.won).toBe(false);
  g.world.fuel = 4;
  Interactions.interact(g);
  expect(p.inventory.count("beacon")).toBe(0);
  const next = decodeGame(encodeGame(g));
  expect(next.progress.won).toBe(true);
  expect(next.discoveries.badges.has("rescued")).toBe(true);
  next.update(0.05, idle);
  expect(next.time).toBeGreaterThan(g.time);
});
