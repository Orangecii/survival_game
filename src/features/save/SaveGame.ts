import { Config } from "../../config/game.config";
import { InventoryConfig } from "../../config/inventory.config";
import { Game, Area } from "../../core/Game";
import { buildingKinds, chestSlots } from "../../data/buildings";
import { Species } from "../../data/enemies";
import { Items, type ItemAmounts } from "../../data/items";
import { Weapons, type WeaponId } from "../../data/weapons";
import { Tile } from "../../world/Tile";
import { World } from "../../world/World";
import { createStructure } from "../building/Structure";
import { animalKinds, itemIds, Discoveries } from "../discovery/Discoveries";
import { createAnimal } from "../enemies/Animal";
import { growTime } from "../farming/Farming";
import type { Slot } from "../inventory/Inventory";
import { quests } from "../progress/Progress";

import { modeIds } from "../../data/modes";
import { talents } from "../skills/Skills";
import { incidentIds } from "../adventure/Events";
import { islands, treasures, landmark } from "../../world/Islands";
import { maxIntegrity } from "../building/Structure";
const version = 2;
export const maxSaveBytes = 2_000_000;
const mapSize = Config.columns * Config.rows;
function snapshot({ world, enemies, combat }: Area) {
  // Tái tạo nền từ seed. Lưu cả cây mới chặt dở, kể cả sau khi hiệu ứng rung kết thúc.
  const changes: { index: number; hits: number; regrow: number; shake: number }[] = [];
  world.tiles.forEach((row, y) =>
    row.forEach((t, x) => {
      if (t.hits || t.shake || !t.active)
        changes.push({
          index: y * Config.columns + x,
          hits: t.hits,
          regrow: t.regrowTime,
          shake: t.shake,
        });
    }),
  );
  const structures = Array.from(world.structures.values(), (s) => {
    const { kind, x, y } = s;
    if (kind === "chest") return { kind, x, y, slots: s.storage.slots };
    if (kind === "fire") return { kind, x, y, fuel: s.fire.fuel };
    return s;
  });
  const animals = enemies.animals
    .filter((a) => a.hp > 0)
    .map((a) => ({
      kind: a.kind,
      x: a.x,
      y: a.y,
      hp: a.hp,
      maxHp: a.maxHp,
      face: a.face,
      state: a.state,
      goal: a.goal,
      timer: a.timer,
      alert: a.alert,
      warning: a.warning,
      hit: a.hit,
      cooldown: a.cooldown,
      walk: a.walk,
    }));
  const { cooldown, dodgeCooldown, delay, dashing, hurt, arrows, drops, swing } = combat;
  return {
    floors: [...world.floors.values()],
    fuel: world.fuel,
    changes,
    structures,
    animals,
    wildlifeTimer: enemies.wildlifeTimer,
    wolfTimer: enemies.wolfTimer,
    combat: { cooldown, dodgeCooldown, delay, dashing, hurt, arrows, drops, swing },
  };
}
export function encodeGame(game: Game, savedAt = Date.now()) {
  if (game.dead) throw Error("Ván đã kết thúc.");
  const { player: p, progress } = game;
  const data = {
    version,
    savedAt,
    seed: game.surface.world.seed,
    mode: game.mode,
    skills: { xp: game.skills.xp, uses: game.skills.uses, learned: [...game.skills.learned] },
    voyage: game.voyage,
    events: game.events,
    defense: {
      night: game.defense.night,
      wave: game.defense.wave,
      remaining: game.defense.remaining,
      rewarded: game.defense.rewarded,
    },
    time: game.time,
    clock: game.clock,
    player: {
      x: p.x,
      y: p.y,
      dir: p.dir,
      walk: p.walk,
      sailing: p.sailing,
      drinkCooldown: Math.max(0, p.drinkCooldown),
      hp: p.hp,
      hunger: p.hunger,
      thirst: p.thirst,
      energy: p.energy,
      slots: p.inventory.slots,
      selected: p.inventory.selected,
    },
    progress: { logs: progress.logs, kills: progress.kills, done: [...progress.done] },
    book: game.discoveries.snapshot(),
    surface: snapshot(game.surface),
    cavern: game.cavern ? snapshot(game.cavern) : null,
    returnPoint: game.returnPoint ?? null,
  };
  const json = JSON.stringify(data);
  if (json.length > maxSaveBytes) throw Error("Ván chơi vượt dung lượng lưu.");
  return json;
}

function check(valid: unknown): asserts valid {
  if (!valid) throw Error("Dữ liệu lưu không hợp lệ hoặc khác phiên bản.");
}
function object(v: unknown): Record<string, unknown> {
  check(v !== null && typeof v === "object" && !Array.isArray(v));
  return v as Record<string, unknown>;
}
function list(v: unknown, limit: number): unknown[] {
  check(Array.isArray(v) && v.length <= limit);
  return v;
}
function number(v: unknown, max = 1e9, min = 0) {
  check(typeof v === "number" && Number.isFinite(v) && v >= min && v <= max);
  return v;
}
function integer(v: unknown, max: number, min = 0) {
  const n = number(v, max, min);
  check(Number.isInteger(n));
  return n;
}
function choice<T extends string>(v: unknown, options: readonly T[]): T {
  check(typeof v === "string" && options.includes(v as T));
  return v as T;
}
function point(raw: unknown) {
  const v = object(raw);
  return {
    x: number(v.x, Config.columns * Config.tileSize - 1),
    y: number(v.y, Config.rows * Config.tileSize - 1),
  };
}
function direction(raw: unknown) {
  const v = object(raw);
  const x = number(v.x, 1, -1),
    y = number(v.y, 1, -1);
  check(Math.abs(Math.hypot(x, y) - 1) < 0.001);
  return { x, y };
}
function slots(raw: unknown, chest = false): (Slot | null)[] {
  const allowed = chest
    ? [chestSlots]
    : [InventoryConfig.slots, InventoryConfig.slots + InventoryConfig.extraSlots];
  const entries = list(raw, Math.max(...allowed));
  check(allowed.includes(entries.length));
  return entries.map((value) => {
    if (value === null) return null;
    const entry = object(value);
    const id = choice(entry.id, itemIds);
    const spec = Items[id],
      count = integer(entry.count, spec.stack, 1);
    return spec.durability
      ? { id, count, durability: integer(entry.durability, spec.durability, 1) }
      : { id, count };
  });
}

function flag(v: unknown) {
  check(typeof v === "boolean");
  return v;
}
function cell(raw: unknown) {
  const v = object(raw);
  return { x: integer(v.x, Config.columns - 1), y: integer(v.y, Config.rows - 1) };
}
function land(world: World, x: number, y: number) {
  const t = world.tiles[y][x].type;
  return (t === Tile.GRASS || t === Tile.SAND || t === Tile.ISLE) && !landmark(x, y);
}
function readArea(area: Area, raw: unknown, legacy: boolean) {
  const { world, enemies, combat } = area;
  const data = object(raw);
  world.fuel = number(data.fuel, Config.maxFuel);
  const seen = new Set<number>();
  for (const row of list(data.changes, mapSize)) {
    const t = object(row),
      index = integer(t.index, mapSize - 1);
    const tile = world.tiles[Math.floor(index / Config.columns)][index % Config.columns];
    check(
      !seen.has(index) &&
        [Tile.TREE, Tile.ROCK, Tile.BUSH, Tile.IRON, Tile.CRYSTAL].some(
          (type) => type === tile.type,
        ),
    );
    seen.add(index);
    tile.hits = integer(t.hits, tile.type === Tile.TREE ? 2 : 0);
    tile.regrowTime = number(t.regrow, 90);
    tile.active = tile.regrowTime === 0;
    tile.shake = number(t.shake, 1);
    if (!tile.active || tile.shake) world.changingTiles.add(tile);
  }
  if (!legacy)
    for (const entry of list(data.floors, world.cave ? 0 : mapSize)) {
      const { x, y } = cell(entry);
      check(land(world, x, y) && !world.floorAt(x, y));
      world.floors.set(y * Config.columns + x, { x, y, roof: flag(object(entry).roof) });
    }
  for (const row of list(data.structures, world.cave ? 0 : mapSize)) {
    const v = object(row),
      x = integer(v.x, Config.columns - 1),
      y = integer(v.y, Config.rows - 1);
    check(land(world, x, y) && !world.structureAt(x, y));
    const s = createStructure(choice(v.kind, buildingKinds), x, y);
    if (!legacy && s.kind !== "chest" && s.kind !== "fire") {
      s.level = integer(v.level, 2, 1);
      s.hp = number(v.hp, maxIntegrity(s.level), 1);
      s.cooldown = number(v.cooldown, 5);
    }
    if (s.kind === "gate") {
      check(typeof v.open === "boolean");
      s.open = v.open;
    }
    if (s.kind === "chest") s.storage.slots = slots(v.slots, true);
    if (s.kind === "fire") s.fire.fuel = number(v.fuel, Config.maxFuel);
    if (s.kind === "plot" || s.kind === "coop") {
      s.stage = choice(v.stage, ["empty", "dry", "growing", "ready"] as const);
      s.hours = number(v.hours, growTime);
      check(s.kind !== "coop" || s.stage !== "dry");
    }
    world.addStructure(s);
  }
  enemies.wildlifeTimer = number(data.wildlifeTimer, 60);
  enemies.wolfTimer = number(data.wolfTimer, 60);
  enemies.animals = list(data.animals, 64).map((entry) => {
    const v = object(entry),
      { x, y } = point(v);
    const kind = choice(v.kind, animalKinds);
    check(world.cave === (kind === "guardian" || kind === "bat"));
    const day =
      kind === "wolf"
        ? 1 + (integer(v.maxHp, Species.wolf.hp + 35, Species.wolf.hp) - Species.wolf.hp) / 5
        : 1;
    const a = createAnimal(kind, x, y, day);
    check(a.maxHp === v.maxHp && Number.isInteger(day));
    a.hp = number(v.hp, a.maxHp, 1);
    a.face = number(v.face, 1, -1);
    a.state = choice(v.state, ["idle", "flee", "roam", "guard", "chase", "attack"] as const);
    a.goal = v.goal === null ? null : point(v.goal);
    for (const k of ["timer", "alert", "cooldown", "hit", "warning"] as const)
      a[k] = number(v[k], 60);
    a.walk = number(v.walk);
    return a;
  });
  const c = object(data.combat);
  for (const k of ["cooldown", "delay", "dodgeCooldown", "dashing", "hurt"] as const)
    combat[k] = number(c[k], 5);
  combat.arrows = list(c.arrows, 64).map((entry) => {
    const a = object(entry),
      dir = direction({ x: a.dx, y: a.dy });
    return { ...point(a), dx: dir.x, dy: dir.y, range: number(a.range, Weapons.bow.reach) };
  });
  combat.drops = list(c.drops, 10000).map((entry) => {
    const d = object(entry),
      loot: ItemAmounts = {};
    for (const [id, count] of Object.entries(object(d.loot))) {
      loot[choice(id, itemIds)] = integer(count, 100, 1);
    }
    return { ...point(d), loot };
  });
  if (c.swing !== null) {
    const swing = object(c.swing);
    combat.swing = {
      ...direction(swing),
      id: choice(swing.id, Object.keys(Weapons) as WeaponId[]),
      time: number(swing.time, 1),
    };
  }
}

function parse(raw: string) {
  check(raw.length <= maxSaveBytes);
  const data = object(JSON.parse(raw));
  check(data.version === version || data.version === 1);
  const seed = integer(data.seed, 0xffffffff),
    time = number(data.time),
    savedAt = integer(data.savedAt, 8640000000000000);
  const mode = data.version === 1 ? "normal" : choice(data.mode, modeIds);
  return { data, seed, time, savedAt, mode };
}
export function saveInfo(raw: string) {
  const { seed, time, savedAt, mode } = parse(raw);
  return { seed, day: Math.floor(time / 24) + 1, savedAt, mode };
}

function readAdventure(g: Game, data: Record<string, unknown>) {
  const s = object(data.skills),
    v = object(data.voyage),
    e = object(data.events),
    d = object(data.defense);
  g.skills.xp = integer(s.xp, 1e9);
  g.skills.uses = integer(s.uses, 1e9);
  for (const id of list(s.learned, talents.length)) check(g.skills.learn(choice(id, talents)));
  function indices(value: unknown, count: number) {
    const ids = list(value, count).map((n) => integer(n, count - 1));
    check(ids.length === new Set(ids).size);
    return ids;
  }
  g.voyage.found = indices(v.found, treasures.length);
  g.voyage.fragments = indices(v.fragments, islands.length);
  g.voyage.opened = flag(v.opened);
  g.voyage.ending = flag(v.ending);
  check(!g.voyage.opened || g.voyage.fragments.length === islands.length);
  check(!g.voyage.ending || g.progress.won);
  function fishing(entry: unknown, max: number) {
    const { x, y } = cell(entry);
    check(g.surface.world.tiles[y][x].type === Tile.WATER);
    return { x, y, ready: number(object(entry).ready, max) };
  }
  g.voyage.nets = list(v.nets, mapSize).map((n) => fishing(n, g.time + 4));
  check(
    new Set(g.voyage.nets.map((n) => n.y * Config.columns + n.x)).size === g.voyage.nets.length,
  );
  if (v.cast !== null) {
    check(!g.world.cave);
    g.voyage.cast = fishing(v.cast, g.clock + 3);
  }
  g.defense.night = integer(d.night, g.day);
  g.defense.wave = integer(d.wave, 3);
  g.defense.remaining = integer(d.remaining, 64);
  g.defense.rewarded = flag(d.rewarded);
  g.events.day = integer(e.day, g.day);
  g.events.kind = e.kind === null ? null : choice(e.kind, incidentIds);
  g.events.next = number(e.next);
  g.events.end = number(e.end);
  const fire = g.events.kind === "fire";
  g.events.spots = list(
    e.spots,
    fire ? 3 : g.events.kind === null || g.events.kind === "storm" ? 0 : 1,
  ).map((entry) => {
    const { x, y } = cell(entry);
    check(g.surface.world.tiles[y][x].type === (fire ? Tile.TREE : Tile.WATER));
    return { x, y };
  });
}

export function decodeGame(raw: string, shared?: Discoveries) {
  const { data, seed, time, mode } = parse(raw);
  const book = new Discoveries(data.book);
  const legacy = data.version === 1;
  const game = new Game(seed, shared ?? book, mode);
  game.time = time;
  game.clock = number(data.clock);
  readArea(game.surface, data.surface, legacy);
  if (data.cavern !== null) {
    game.cavern = new Area(new World(seed, true));
    readArea(game.cavern, data.cavern, legacy);
  }
  if (data.returnPoint !== null) {
    check(game.cavern);
    const back = point(data.returnPoint);
    check(!game.surface.world.blocked(back.x, back.y, Config.playerHalfSize));
    game.returnPoint = back;
  }
  const p = game.player,
    player = object(data.player);
  const pos = point(player);
  p.sailing = !legacy && flag(player.sailing);
  check(!p.sailing || !game.world.cave);
  check(!game.world.blocked(pos.x, pos.y, Config.playerHalfSize, p.sailing));
  p.x = pos.x;
  p.y = pos.y;
  p.dir = direction(player.dir);
  p.walk = number(player.walk);
  p.drinkCooldown = number(player.drinkCooldown, 1);
  for (const key of ["hp", "hunger", "thirst", "energy"] as const)
    p[key] = number(player[key], 100);
  check(!game.dead);
  p.inventory.slots = slots(player.slots);
  p.inventory.selected = integer(player.selected, InventoryConfig.hotbar - 1);
  const goals = object(data.progress);
  game.progress.logs = integer(goals.logs, 1e9);
  game.progress.kills = integer(goals.kills, 1e9);
  for (const id of list(goals.done, quests.length))
    game.progress.done.add(
      choice(
        id,
        quests.map((q) => q.id),
      ),
    );
  check(!game.progress.won || game.progress.done.size === quests.length);
  if (!legacy) readAdventure(game, data);
  book.recordInventory(p.inventory);
  shared?.merge(book);
  game.say("Đã khôi phục ván chơi.", "#a7ed97");
  return game;
}
