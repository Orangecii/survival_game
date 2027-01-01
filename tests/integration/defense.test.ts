import { expect, test, vi, afterEach } from "vitest";
import { Game } from "../../src/core/Game";
import { Interactions } from "../../src/features/survival/Interactions";
import { Crafting } from "../../src/features/crafting/CraftingSystem";
import { encodeGame, decodeGame } from "../../src/features/save/SaveGame";
import { createStructure } from "../../src/features/building/Structure";
import { createAnimal } from "../../src/features/enemies/Animal";
import { bloodMoon } from "../../src/features/defense/Defense";
import { mulberry } from "../../src/utils/random";
import { tileCenter } from "../../src/world/Tile";
import { idle } from "../fixtures";

afterEach(() => vi.restoreAllMocks());
test("Mái cần sàn, che gió, có thể xếp tầng với giường và tháo theo thứ tự", () => {
  const g = new Game(42),
    bag = g.player.inventory;
  bag.exchange({}, { wood: 8, fiber: 3, stone: 2 });
  const cell = { x: 64, y: 65 };
  g.building.mode = "roof";
  expect(g.building.confirm(g, cell)).toBe(false);
  for (const mode of ["floor", "roof", "bed", "upgrade"] as const) {
    g.building.mode = mode;
    expect(g.building.confirm(g, cell)).toBe(true);
  }
  expect(g.world.structureAt(64, 65)?.level).toBe(2);
  g.player.hp = 30;
  g.player.energy = 10;
  g.building.mode = null;
  Interactions.interact(g);
  expect(g.player.hp).toBe(80);
  expect(g.player.energy).toBe(100);
  const other = decodeGame(encodeGame(g));
  expect(other.world.floorAt(64, 65)?.roof).toBe(true);
  expect(other.world.structureAt(64, 65)?.level).toBe(2);
  g.building.mode = "remove";
  expect(g.building.confirm(g, cell)).toBe(true);
  g.player.y = tileCenter(65);
  g.events.start(g, "storm");
  const initial = g.player.x;
  g.update(0.05, idle);
  expect(g.player.x).toBe(initial);
  expect(g.building.confirm(g, cell)).toBe(true);
  expect(g.world.floorAt(64, 65)?.roof).toBe(false);
  g.update(0.05, idle);
  expect(g.player.x).toBeGreaterThan(initial);
  expect(g.building.confirm(g, cell)).toBe(true);
  expect(g.world.floors.size).toBe(0);
  expect(bag.count("wood")).toBe(6);
});
test("Kinh nghiệm đến từ hoạt động thành công, học theo nhánh, giảm gỗ và mở công thức", () => {
  const g = new Game(7),
    bag = g.player.inventory;
  expect(Crafting.craft(g, "pick")).toBe(false);
  expect(g.skills.xp).toBe(0);
  bag.exchange({}, { wood: 8, stone: 3, pearl: 1, herb: 1 });
  expect(Crafting.craft(g, "pick")).toBe(true);
  expect(g.skills.xp).toBeGreaterThan(0);
  g.skills.gain(g, 114);
  expect(g.skills.points).toBe(3);
  expect(g.skills.learn("master")).toBe(false);
  g.skills.learn("thrift");
  expect(Crafting.cost("pick", g).wood).toBe(2);
  expect(Crafting.cost("pick").wood).toBe(3);
  expect(g.skills.learn("thrift")).toBe(false);
  g.skills.learn("care");
  expect([g.skills.shouldWear(), g.skills.shouldWear(), g.skills.shouldWear()]).toEqual([
    true,
    true,
    false,
  ]);
  g.world.addStructure(createStructure("bench", 64, 65));
  expect(Crafting.craft(g, "tonic")).toBe(false);
  g.skills.learn("master");
  expect(Crafting.craft(g, "tonic")).toBe(true);
  expect(g.skills.points).toBe(0);
  bag.select(bag.slots.findIndex((s) => s?.id === "pick"));
  bag.wearTool();
  Interactions.interact(g);
  expect(bag.held?.durability).toBe(12);
  expect(decodeGame(encodeGame(g)).skills.has("master")).toBe(true);
});
test("Độ khó tác động đến sinh tồn, sát thương và chế tạo. Sandbox cho phép xây miễn phí", () => {
  const games = (["easy", "normal", "hardcore", "sandbox"] as const).map(
    (mode) => new Game(55, undefined, mode),
  );
  for (const g of games) {
    g.player.hp = 80;
    g.update(0.05, idle);
    g.combat.bite(g, createAnimal("boar", tileCenter(63), tileCenter(64)));
    expect(decodeGame(encodeGame(g)).mode).toBe(g.mode);
  }
  const [easy, normal, hard, sandbox] = games;
  expect(easy.player.hp).toBeGreaterThan(normal.player.hp);
  expect(hard.player.hp).toBeLessThan(normal.player.hp);
  expect(hard.player.thirst).toBeLessThan(normal.player.thirst);
  expect(sandbox.player.hp).toBe(100);
  expect(sandbox.player.hunger).toBe(100);
  expect(Crafting.craft(sandbox, "relic")).toBe(true);
  sandbox.building.mode = "tower";
  expect(sandbox.building.confirm(sandbox, { x: 65, y: 64 })).toBe(true);
});
test("Bẫy có thể đi qua, tháp tự bắn và thời gian chờ được giữ khi lưu", () => {
  const g = new Game(88);
  const trap = createStructure("trap", 65, 64),
    tower = createStructure("tower", 64, 65);
  g.world.addStructure(trap);
  g.world.addStructure(tower);
  expect(g.world.isSolid(65, 64)).toBe(false);
  const foe = createAnimal("boar", tileCenter(65), tileCenter(64));
  g.enemies.animals.push(foe);
  g.defense.update(g, 0.05);
  expect(foe.hp).toBe(65 - 32 - 17);
  const other = decodeGame(encodeGame(g));
  other.defense.update(other, 0.05);
  expect(other.enemies.animals[0].hp).toBe(foe.hp);
  other.defense.update(other, 1);
  expect(other.enemies.animals[0].hp).toBe(0);
});
test.each(["wall", "gate"] as const)("Sói đỏ phá %s ngay cả khi trại còn lửa", (kind) => {
  const g = new Game(1234);
  const barrier = createStructure(kind, 65, 64);
  g.world.addStructure(barrier);
  const a = createAnimal("raider", tileCenter(66), tileCenter(64));
  for (let n = 0; n < 6; n++) g.enemies.act(g, a, 1.2);
  expect(g.world.structureAt(65, 64)).toBeUndefined();
});
test("Đợt thường và ba đợt trăng máu qua nửa đêm, tải lại không nhân đôi thưởng", () => {
  vi.spyOn(Math, "random").mockImplementation(mulberry(892));
  let g = new Game(13);
  g.time = 20;
  g.defense.update(g, 0.05);
  expect(g.defense.wave).toBe(0);
  g.time = 44;
  g.defense.update(g, 0.05);
  expect(g.defense.wave).toBe(1);
  g.time = 54;
  g.enemies.update(g, 0.05);
  for (const [i, h] of [20, 23, 26].entries()) {
    g.time = 6 * 24 + h;
    expect(bloodMoon(g)).toBe(true);
    g.defense.update(g, 0.05);
    expect(g.defense.wave).toBe(i + 1);
    expect(g.defense.remaining).toBeGreaterThan(0);
    g = decodeGame(encodeGame(g));
    for (const a of g.enemies.animals) if (a.kind === "raider") g.combat.damage(g, a, 100, 0, 0);
    g.defense.update(g, 0.05);
    expect(g.player.inventory.count("pearl")).toBe(i === 2 ? 3 : 0);
  }
  g = decodeGame(encodeGame(g));
  g.defense.update(g, 0.05);
  expect(g.player.inventory.count("pearl")).toBe(3);
  g.time = 7 * 24 + 6;
  expect(bloodMoon(g)).toBe(false);
});

test("Ván liên tục từ sáng ngày 1 đến sáng ngày 8, lưu và tải mỗi ngày", () => {
  vi.spyOn(Math, "random").mockImplementation(mulberry(402));
  let g = new Game(1234, undefined, "sandbox");
  for (const [x, y] of [
    [64, 65],
    [65, 64],
  ]) {
    g.building.mode = "tower";
    expect(g.building.confirm(g, { x, y })).toBe(true);
    g.building.mode = "upgrade";
    expect(g.building.confirm(g, { x, y })).toBe(true);
  }
  g.building.mode = null;
  const raids = new Set<number>(),
    events = new Set<string>();
  while (g.time < 174.1) {
    const day = g.day;
    g.update(0.05, idle);
    if (g.events.kind) events.add(g.events.kind);
    if (g.defense.wave > 0) raids.add(g.defense.night);
    if (g.day !== day) g = decodeGame(encodeGame(g));
  }
  expect(g.day).toBe(8);
  expect(g.dead).toBe(false);
  expect(g.events.day).toBe(7);
  expect(events.size).toBeGreaterThan(1);
  expect([...raids]).toEqual([2, 3, 4, 5, 6, 7]);
  expect(g.defense.wave).toBe(3);
  expect(g.enemies.animals.some((a) => a.kind === "raider")).toBe(false);
});

test("Kỹ năng thay đổi đói khát, hồi máu, chí mạng và thời gian né", () => {
  const g = new Game(1);
  g.skills.gain(g, 240);
  for (const id of ["forage", "water", "heal", "power", "critical", "agile"] as const)
    expect(g.skills.learn(id)).toBe(true);
  g.player.hp = 50;
  g.update(0.05, idle);
  expect(g.player.hp).toBeCloseTo(50 + (3 * 0.05) / 4);
  expect(g.player.hunger).toBeCloseTo(100 - (3 * 0.75 * 0.05) / 4);
  expect(g.player.thirst).toBeCloseTo(100 - (4 * 0.75 * 0.05) / 4);
  vi.spyOn(Math, "random").mockReturnValue(0.1);
  const a = createAnimal("boar", tileCenter(65), tileCenter(64));
  g.combat.damage(g, a, 20, 1, 0);
  expect(a.hp).toBe(15);
  g.combat.dodge(g, idle);
  expect(g.combat.dodgeCooldown).toBeCloseTo(0.9);
});
