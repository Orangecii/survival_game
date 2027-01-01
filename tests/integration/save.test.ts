import { test, expect, afterEach, vi } from "vitest";
import { Game } from "../../src/core/Game";
import { Config } from "../../src/config/game.config";
import { encodeGame, decodeGame, saveInfo } from "../../src/features/save/SaveGame";
import { createStructure } from "../../src/features/building/Structure";
import { createAnimal } from "../../src/features/enemies/Animal";
import { Interactions } from "../../src/features/survival/Interactions";
import { Tile } from "../../src/world/Tile";
import { idle } from "../fixtures";
import { SaveLibrary, readSlot, newest, prefix } from "../../src/ui/menu/SaveLibrary";

afterEach(() => vi.unstubAllGlobals());
test("Khôi phục đúng cây chặt dở, tài nguyên, túi mở rộng, độ bền, rương và công trình", () => {
  const game = new Game(42),
    bag = game.player.inventory,
    w = game.world;
  const tree = w.tiles.flat().find((t) => t.type === Tile.TREE)!;
  Interactions.chop(game, tree);
  w.update(2, 0.5);
  expect(w.changingTiles.has(tree)).toBe(false);
  const rock = w.tiles.flat().find((t) => t.type === Tile.ROCK)!;
  Interactions.mine(game, rock);
  bag.exchange({}, { pick: 1, axe: 1 }, 6);
  const index = bag.slots.findIndex((s) => s?.id === "axe");
  bag.wearTool(index);
  const x = Config.spawn.x,
    y = Config.spawn.y;
  const chest = createStructure("chest", x + 1, y);
  if (chest.kind !== "chest") throw Error();
  bag.transferTo(index, chest.storage);
  w.addStructure(chest);
  bag.select(bag.slots.findIndex((s) => s?.id === "pick"));
  bag.wearTool();
  const gate = createStructure("gate", x, y - 1),
    fire = createStructure("fire", x - 1, y),
    plot = createStructure("plot", x, y + 1);
  if (gate.kind !== "gate" || fire.kind !== "fire" || plot.kind !== "plot") throw Error();
  gate.open = true;
  fire.fire.fuel = 4;
  plot.stage = "growing";
  for (const s of [gate, fire, plot]) w.addStructure(s);
  game.player.hp = 79;
  game.time = 25;
  game.enemies.animals.push(createAnimal("wolf", game.player.x, game.player.y, 2));
  game.enemies.animals[0].warning = 0.28;
  game.combat.arrows.push({ x: game.player.x, y: game.player.y, dx: 1, dy: 0, range: 115 });
  game.combat.drops.push({ x: game.player.x, y: game.player.y, loot: { hide: 2 } });
  game.combat.dodgeCooldown = 1;
  w.update(8, 2);
  const raw = encodeGame(game, 1234);
  expect(saveInfo(raw)).toEqual({ seed: 42, savedAt: 1234, day: 2, mode: "normal" });
  const loaded = decodeGame(raw);
  expect(encodeGame(loaded, 1234)).toEqual(raw);
  expect(loaded.player.inventory.held?.durability).toBe(11);
  expect(loaded.player.inventory.slots).toHaveLength(24);
  expect(loaded.world.tiles.flat().find((t) => t.type === Tile.TREE)?.hits).toBe(1);
  expect(loaded.world.fires.size).toBe(2);
  const newChest = loaded.world.structureAt(x + 1, y);
  if (newChest?.kind !== "chest") throw Error();
  expect(newChest.storage.slots[0]?.durability).toBe(11);
  newChest.storage.removeOne(0);
  expect(chest.storage.count("axe")).toBe(1);
  loaded.world.update(68, 4);
  expect(loaded.world.tiles.flat().find((t) => t.type === Tile.ROCK)?.active).toBe(true);
  expect(loaded.world.structureAt(x, y + 1)).toMatchObject({ stage: "ready" });
  expect(loaded.world.isSolid(x, y - 1)).toBe(false);
});

test("Tải trong hang giữ trạng thái hai tầng, lối về và tiến độ trong lúc đi xa", () => {
  const g = new Game(1234);
  const start = { x: g.player.x, y: g.player.y };
  const farm = createStructure("coop", 64, 65);
  if (farm.kind !== "coop") throw Error();
  farm.stage = "growing";
  g.world.addStructure(farm);
  g.travel();
  g.enemies.animals[0].hp = 9;
  g.world.deplete(
    g.world.tiles.flat().find((t) => t.type === Tile.IRON)!,
    75,
  );
  g.update(0.05, idle);
  const loaded = decodeGame(encodeGame(g));
  expect(loaded.world.cave).toBe(true);
  expect(loaded.returnPoint).toEqual(start);
  expect(loaded.enemies.animals[0].hp).toBe(9);
  expect(loaded.progress.done.has("cave")).toBe(true);
  expect(loaded.discoveries.badges.has("explorer")).toBe(true);
  expect(loaded.surface.world.structureAt(64, 65)).toMatchObject({ hours: 0.0125 });
  loaded.travel();
  expect(loaded.player).toMatchObject(start);
  expect(loaded.world.cave).toBe(false);
  const back = decodeGame(encodeGame(loaded));
  back.travel();
  expect(back.enemies.animals[0].hp).toBe(9);
  expect(back.world.tiles.flat().find((t) => t.type === Tile.IRON)?.active).toBe(false);
});

test("Từ chối tệp lỗi, phiên bản lạ, ô sai, vị trí bị chặn và vật phẩm không tồn tại", () => {
  const g = new Game(0),
    raw = encodeGame(g);
  expect(() => decodeGame("{")).toThrow();
  for (const patch of [
    { version: 999 },
    { seed: -1 },
    { player: { ...JSON.parse(raw).player, x: -1 } },
    { player: { ...JSON.parse(raw).player, x: 0, y: 0 } },
    { player: { ...JSON.parse(raw).player, slots: [] } },
    { player: { ...JSON.parse(raw).player, slots: Array(18).fill({ id: "invalid", count: 1 }) } },
    { surface: { ...JSON.parse(raw).surface, structures: [{ kind: "wall", x: 64, y: 64 }] } },
    {
      surface: {
        ...JSON.parse(raw).surface,
        structures: [{ kind: "gate", x: 65, y: 64, open: "yes" }],
      },
    },
    { progress: { logs: 3, kills: 7, done: ["rescue"] } },
  ]) {
    const modified = { ...JSON.parse(raw), ...patch };
    expect(() => decodeGame(JSON.stringify(modified))).toThrow();
  }
  expect(g.progress.won).toBe(false);
});

test("Tự lưu cách 30 giây, bỏ qua tạm dừng và tử vong, không ghi đè 3 ô thủ công", () => {
  const db = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => db.get(k),
    setItem: (k: string, v: string) => db.set(k, v),
  });
  const saves = new SaveLibrary(),
    g = new Game(7);
  for (const place of ["1", "2", "3"] as const) {
    g.time += 24;
    saves.save(g, place);
  }
  g.paused = true;
  saves.tick(g, 50);
  expect(readSlot("auto").status).toBe("empty");
  g.paused = false;
  saves.tick(g, 29);
  expect(readSlot("auto").status).toBe("empty");
  g.time += 24;
  saves.tick(g, 1);
  expect(newest()?.day).toBe(5);
  const before = db.get(prefix + "auto");
  expect(before).toBeTruthy();
  g.player.hp = 0;
  saves.tick(g, 40, true);
  expect(db.get(prefix + "auto")).toBe(before);
  for (const i of [1, 2, 3]) expect(decodeGame(db.get(prefix + i)!).day).toBe(i + 1);
  db.set(prefix + "1", "bad");
  expect(readSlot("1").status).toBe("unavailable");
  expect(readSlot("2").status).toBe("ok");
});
test("Trình duyệt chặn lưu trữ vẫn có thể xuất và nhập ván bằng tệp", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw Error();
    },
    setItem: () => {
      throw Error();
    },
  });
  const saves = new SaveLibrary(),
    g = new Game(1);
  expect(saves.tick(g, 30)).toBe(false);
  expect(decodeGame(encodeGame(g)).world.seed).toBe(1);
  expect(g.message.text).toContain("xuất tệp");
});

test("Nạp tệp qua máy khác gộp khám phá cũ với mới và lưu khám phá tiếp theo", () => {
  const source = new Game(12);
  source.player.inventory.exchange({}, { iron: 1 });
  source.travel();
  const local = new Game(88).discoveries;
  local.items.add("spear");
  const game = decodeGame(encodeGame(source), local);
  expect(game.discoveries).toBe(local);
  expect(local.items.has("spear")).toBe(true);
  expect(local.items.has("iron")).toBe(true);
  expect(local.badges.has("explorer")).toBe(true);
  game.player.inventory.exchange({}, { corn: 1 });
  expect(local.items.has("corn")).toBe(true);
});

test("Cây không mọc đè lên vị trí quay về và bản lưu ngoài hang vẫn sử dụng được", () => {
  const g = new Game(8);
  const tree = g.world.tiles.flat().findIndex((t) => t.type === Tile.TREE);
  g.player.x = ((tree % Config.columns) + 0.5) * Config.tileSize;
  g.player.y = (Math.floor(tree / Config.columns) + 0.5) * Config.tileSize;
  g.world.deplete(g.world.tiles.flat()[tree], 1);
  g.travel();
  g.update(1, idle);
  const next = decodeGame(encodeGame(g));
  next.travel();
  expect(next.world.blocked(next.player.x, next.player.y, Config.playerHalfSize)).toBe(false);
});
