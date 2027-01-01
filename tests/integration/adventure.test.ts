import { expect, test } from "vitest";
import { Game } from "../../src/core/Game";
import { Interactions } from "../../src/features/survival/Interactions";
import { Crafting } from "../../src/features/crafting/CraftingSystem";
import { encodeGame, decodeGame } from "../../src/features/save/SaveGame";
import { Config } from "../../src/config/game.config";
import { Tile, tileCenter } from "../../src/world/Tile";
import { islands, treasures, resident, vault } from "../../src/world/Islands";
import type { Point } from "../../src/utils/math";
import { quests } from "../../src/features/progress/Progress";
import { createStructure } from "../../src/features/building/Structure";
import { idle } from "../fixtures";

function at(g: Game, p: Point) {
  g.player.x = tileCenter(p.x);
  g.player.y = tileCenter(p.y);
}
function reload(g: Game) {
  const raw = encodeGame(g, 1);
  const other = decodeGame(raw);
  expect(encodeGame(other, 1)).toEqual(raw);
  return other;
}
test("Bè mở đường qua biển riêng cho người chơi, giữ được trạng thái lênh đênh", () => {
  const g = new Game(1234),
    bag = g.player.inventory;
  bag.exchange({}, { rope: 1, wood: 6 });
  expect(Crafting.craft(g, "raft")).toBe(true);
  at(g, { x: 13, y: 9 });
  g.voyage.toggle(g);
  g.world.move(g.player, 96, 0, 8, g.player.sailing);
  expect(g.world.onWater(g.player)).toBe(true);
  expect(g.world.blocked(g.player.x, g.player.y, 8)).toBe(true);
  expect(g.world.blocked(-1, 90, 8, true)).toBe(true);
  const loaded = reload(g);
  loaded.voyage.toggle(loaded);
  expect(loaded.player.sailing).toBe(true);
  loaded.travel();
  expect(loaded.world.cave).toBe(false);
  at(loaded, islands[0]);
  loaded.voyage.toggle(loaded);
  expect(loaded.player.sailing).toBe(false);
  expect(loaded.player.inventory.count("raft")).toBe(1);
});
test("Câu đúng lúc, lỡ nhịp và thu lưới sau khi tải lại, không mất cá khi túi đầy", () => {
  let g = new Game(42);
  at(g, { x: 7, y: 114 });
  g.player.inventory.exchange({}, { rod: 1, net: 1, raft: 1 });
  g.voyage.toggle(g);
  g.player.inventory.select(1);
  Interactions.interact(g);
  expect(g.voyage.cast).toBeTruthy();
  Interactions.interact(g);
  expect(g.player.inventory.count("fish")).toBe(0);
  g = reload(g);
  g.clock = g.voyage.cast!.ready;
  Interactions.interact(g);
  expect(g.player.inventory.count("fish")).toBe(1);
  expect(g.player.inventory.held?.durability).toBe(23);
  Interactions.interact(g);
  g.clock += 7;
  g.voyage.update(g);
  expect(g.voyage.cast).toBe(null);
  g.player.inventory.select(2);
  Interactions.interact(g);
  expect(g.voyage.nets).toHaveLength(1);
  Interactions.interact(g);
  expect(g.player.inventory.count("net")).toBe(0);
  g = reload(g);
  g.time += 4;
  const bag = g.player.inventory;
  for (let i = 0; i < bag.slots.length; i++)
    if (!bag.slots[i]) bag.slots[i] = { id: "stone", count: 20 };
  Interactions.interact(g);
  expect(g.voyage.nets).toHaveLength(1);
  bag.slots[2] = null;
  Interactions.interact(g);
  expect(g.voyage.nets).toHaveLength(0);
  expect(bag.count("net")).toBe(1);
  expect(bag.count("fish")).toBe(4);
});
test("Cả ba đảo dẫn tới cửa đá, công thức ẩn ở bàn và kết thúc bằng la bàn", () => {
  let g = new Game(15);
  g.player.inventory.exchange({}, { fish: 2, raft: 1, crystal: 2 });
  g.voyage.toggle(g);
  for (const t of treasures) expect(g.world.tiles[t.y][t.x].type).toBe(Tile.WATER);
  at(g, treasures[0]);
  Interactions.interact(g);
  Interactions.interact(g);
  expect(g.player.inventory.count("pearl")).toBe(2);
  at(g, resident(islands[0]));
  Interactions.interact(g);
  expect(g.player.inventory.count("fish")).toBe(0);
  expect(g.player.inventory.count("iron")).toBe(2);
  for (const i of islands) {
    at(g, i);
    expect(g.world.tiles[i.y][i.x].type).toBe(Tile.ISLE);
    Interactions.interact(g);
  }
  g.voyage.toggle(g);
  g = reload(g);
  expect(g.voyage.fragments).toEqual([0, 1, 2]);
  expect(Crafting.craft(g, "relic")).toBe(false);
  at(g, Config.spawn);
  g.travel();
  at(g, { x: vault.x - 1, y: vault.y });
  Interactions.interact(g);
  expect(g.voyage.opened).toBe(true);
  g.travel();
  expect(Crafting.craft(g, "relic")).toBe(false);
  g.world.addStructure(createStructure("bench", 64, 65));
  expect(Crafting.craft(g, "relic")).toBe(true);
  const bag = g.player.inventory;
  bag.select(bag.slots.findIndex((s) => s?.id === "relic"));
  at(g, { x: 66, y: 64 });
  g.player.dir = { x: 1, y: 0 };
  Interactions.interact(g);
  expect(g.progress.won).toBe(false);
  for (const q of quests.slice(0, -1)) g.progress.mark(g, q.id);
  Interactions.interact(g);
  expect(g.progress.won).toBe(true);
  expect(reload(g).voyage.ending).toBe(true);
});
test("Sự kiện được khôi phục cùng vị trí và chỉ nhận vật phẩm một lần", () => {
  for (const kind of ["crate", "wreck"] as const) {
    let g = new Game(21);
    g.events.start(g, kind);
    g.time += 1;
    const before = { ...g.events.spots[0] };
    g.events.update(g, 1);
    if (kind === "crate") expect(g.events.spots[0]).not.toEqual(before);
    g = reload(g);
    g.player.sailing = true;
    at(g, g.events.spots[0]);
    Interactions.interact(g);
    Interactions.interact(g);
    expect(g.events.kind).toBeNull();
    expect(g.player.inventory.count(kind === "crate" ? "bandage" : "pearl")).toBe(1);
  }
});
test("Cháy rừng lan qua cây và có thể dập bằng nước", () => {
  const g = new Game(1234);
  g.events.start(g, "fire");
  g.time += 1;
  g.events.update(g, 1);
  expect(g.events.spots.length).toBeGreaterThan(1);
  const fire = g.events.spots[0];
  const count = g.events.spots.length;
  at(g, { x: fire.x - 1, y: fire.y });
  Interactions.interact(g);
  expect(g.events.spots.length).toBe(count - 1);
  expect(g.player.thirst).toBe(95);
});
test("Ván V1.0 thiếu dữ liệu mở rộng vẫn tải được. Tệp hỏng bị từ chối", () => {
  const g = new Game(9);
  const legacy = JSON.parse(encodeGame(g));
  legacy.version = 1;
  delete legacy.surface.floors;
  delete legacy.player.sailing;
  for (const field of ["skills", "voyage", "defense", "mode", "events"]) delete legacy[field];
  legacy.surface.structures.push({ kind: "wall", x: 65, y: 64 });
  const restored = decodeGame(JSON.stringify(legacy));
  expect(restored.mode).toBe("normal");
  expect(restored.world.structureAt(65, 64)?.hp).toBe(80);
  restored.update(0.05, idle);
  const data = JSON.parse(encodeGame(restored));
  for (const patch of [
    { mode: "unknown" },
    { skills: { xp: 40, uses: 0, learned: ["master"] } },
    { voyage: { ...data.voyage, nets: [{ x: 64, y: 64, ready: 0 }] } },
    { voyage: { ...data.voyage, fragments: [0, 0, 0] } },
    { events: { ...data.events, kind: "fire", spots: [{ x: 999, y: 10 }] } },
  ]) {
    expect(() => decodeGame(JSON.stringify({ ...data, ...patch }))).toThrow();
  }
});
