import { landmark } from "../../world/Islands";
import { maxIntegrity } from "./Structure";
import { Config } from "../../config/game.config";
import type { Game } from "../../core/Game";
import {
  Buildings,
  buildRange,
  restCost,
  restEnergy,
  type BuildingKind,
} from "../../data/buildings";
import { itemEntries, Items } from "../../data/items";
import type { Point } from "../../utils/math";
import { Tile, tileCenter } from "../../world/Tile";
import { createStructure, type Structure } from "./Structure";

export type BuildMode = BuildingKind | "remove" | "upgrade";

function overlaps(point: Point, half: number, x: number, y: number) {
  // Cùng cách tính biên ô với World.blocked để không khóa nhân vật sát mép tường.
  const size = Config.tileSize;
  return (
    point.x + half >= x * size &&
    point.x - half < (x + 1) * size &&
    point.y + half >= y * size &&
    point.y - half < (y + 1) * size
  );
}

function occupied(game: Game, x: number, y: number) {
  return (
    overlaps(game.player, Config.playerHalfSize, x, y) ||
    game.enemies.animals.some((a) => a.hp > 0 && overlaps(a, a.half, x, y)) ||
    game.combat.drops.some((drop) => overlaps(drop, 4, x, y))
  );
}

export function buildingInFront(game: Game) {
  const { player } = game;
  return {
    x: Math.floor(player.x / Config.tileSize) + Math.round(player.dir.x),
    y: Math.floor(player.y / Config.tileSize) + Math.round(player.dir.y),
  };
}

export const upgradeCost = { wood: 2, stone: 2 };
export function canUpgrade(s: Structure) {
  return ["tower", "trap", "gate", "wall", "bench", "bed"].includes(s.kind);
}
export function buildCost(mode: BuildMode) {
  return mode === "upgrade" ? upgradeCost : mode === "remove" ? {} : Buildings[mode].cost;
}
export class BuildingSystem {
  mode: BuildMode | null = null;

  // Dùng cùng quy tắc cho hình xem trước và thao tác xác nhận.
  blockedReason(game: Game, { x, y }: Point) {
    const { world, player } = game;
    const mode = this.mode;
    if (!mode || game.dead || game.paused) return "Không thể xây lúc này";
    if (world.cave) return "Chỉ xây được trên mặt đảo";
    const tile = world.tiles[y]?.[x];
    if (!tile || !Number.isInteger(x) || !Number.isInteger(y)) return "Ngoài đảo";
    if (
      Math.hypot(player.x - tileCenter(x), player.y - tileCenter(y)) >
      buildRange * Config.tileSize
    )
      return "Quá xa";
    const existing = world.structureAt(x, y);
    const floor = world.floorAt(x, y);
    const free = game.mode === "sandbox";
    if (mode === "remove" && !existing && floor) {
      if (!world.canReach(player, x, y, player.sailing)) return "Có vật cản";
      return free || player.inventory.plan({}, Buildings[floor.roof ? "roof" : "floor"].cost)
        ? ""
        : "Túi đầy";
    }
    if (mode === "remove") {
      if (!existing)
        return tile.type === Tile.FIRE ? "Giữ lại trại ban đầu" : "Chọn công trình để tháo";
      if ((existing.kind === "plot" || existing.kind === "coop") && existing.stage !== "empty")
        return "Hãy thu hoạch trước khi tháo";
      if (existing.kind === "chest" && existing.storage.slots.some(Boolean))
        return "Hãy lấy hết đồ trong rương";
      if (!world.canReach(player, x, y, player.sailing)) return "Có vật cản";
      if (!free && !player.inventory.plan({}, Buildings[existing.kind].cost))
        return "Túi không đủ chỗ nhận vật liệu";
      return "";
    }
    if (!world.canReach(player, x, y, player.sailing)) return "Có vật cản";
    if (mode === "upgrade") {
      if (!existing || !canUpgrade(existing)) return "Chọn tường, cổng, giường, bàn, bẫy hoặc tháp";
      if (existing.level === 2 && existing.hp === maxIntegrity(2)) return "Đã đạt cấp tối đa";
    } else {
      if (landmark(x, y)) return "Khu di tích";
      if (tile.type !== Tile.GRASS && tile.type !== Tile.SAND && tile.type !== Tile.ISLE)
        return "Cần đất hoặc cát trống";
      if (mode === "roof") {
        if (!floor) return "Cần dựng sàn trước";
        if (floor.roof) return "Đã có mái";
      } else if (mode === "floor") {
        if (floor) return "Đã có sàn";
      } else {
        if (existing) return "Ô đã có công trình";
        if (occupied(game, x, y)) return "Ô đang bị chiếm";
      }
    }
    if (free) return "";
    const missing = itemEntries(buildCost(mode))
      .map(([id, n]) => [id, n - player.inventory.count(id)] as const)
      .filter(([, n]) => n > 0)
      .map(([id, n]) => n + " " + Items[id].name.toLowerCase());
    return missing.length ? "Thiếu " + missing.join(", ") : "";
  }

  confirm(game: Game, point: Point) {
    const mode = this.mode;
    if (!mode || game.dead || game.paused) return false;
    const reason = this.blockedReason(game, point);
    if (reason) {
      game.say(reason, "#ffbf78");
      return false;
    }
    const { x, y } = point;
    const { world, player } = game;
    const key = y * Config.columns + x,
      floor = world.floorAt(x, y),
      previous = world.structureAt(x, y);
    const free = game.mode === "sandbox";
    if (mode === "remove") {
      const kind = previous?.kind ?? (floor?.roof ? "roof" : "floor");
      if (!free && !player.inventory.exchange({}, Buildings[kind].cost)) return false;
      if (previous) world.removeStructure(previous);
      else if (floor?.roof) floor.roof = false;
      else world.floors.delete(key);
      game.say("Đã tháo " + Buildings[kind].name.toLowerCase() + ".");
    } else if (mode === "upgrade") {
      if (!previous || (!free && !player.inventory.exchange(upgradeCost, {}))) return false;
      const repair = previous.level === 2;
      previous.level = 2;
      previous.hp = maxIntegrity(2);
      game.say(repair ? "Đã sửa chữa." : "Đã nâng lên cấp 2.");
    } else {
      if (!free && !player.inventory.exchange(Buildings[mode].cost, {})) return false;
      if (mode === "floor") world.floors.set(key, { x, y, roof: false });
      else if (mode === "roof" && floor) floor.roof = true;
      else world.addStructure(createStructure(mode, x, y));
      game.progress.award(game, "builder");
      game.say(
        mode === "fire"
          ? "Đã dựng bếp. Thoát xây rồi nhấn E để thêm gỗ."
          : "Đã dựng " + Buildings[mode].name.toLowerCase() + ".",
        "#ade9ce",
      );
    }
    game.sound.emit("build");
    // Đường đi cũ có thể vừa bị chặn hoặc vừa được mở.
    for (const animal of game.enemies.animals) animal.repath = 0;
    return true;
  }
}

export function useGate(game: Game, gate: Extract<Structure, { kind: "gate" }>) {
  if (gate.open && occupied(game, gate.x, gate.y))
    return game.say("Lối đi đang bị chiếm.", "#ffbf78");
  gate.open = !gate.open;
  for (const animal of game.enemies.animals) animal.repath = 0;
  game.say(gate.open ? "Đã mở cổng." : "Đã đóng cổng.");
}

export function rest(game: Game) {
  const p = game.player;
  const before = Math.round(p.energy);
  if (before >= Config.maxStat) return game.say("Năng lượng đã đầy.");
  if (p.hunger <= restCost || p.thirst <= restCost)
    return game.say("Cần ăn uống trước khi nghỉ.", "#ffbf78");
  p.energy = Math.min(p.energy + restEnergy, Config.maxStat);
  p.hunger -= restCost;
  p.thirst -= restCost;
  game.say(
    `Nghỉ tại lều · +${Math.round(p.energy) - before} năng lượng · −${restCost} no · −${restCost} nước`,
    "#ade9ce",
  );
}
