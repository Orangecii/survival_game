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

export type BuildMode = BuildingKind | "remove";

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
    if (mode === "remove") {
      if (!existing)
        return tile.type === Tile.FIRE ? "Giữ lại trại ban đầu" : "Chọn công trình để tháo";
      if ((existing.kind === "plot" || existing.kind === "coop") && existing.stage !== "empty")
        return "Hãy thu hoạch trước khi tháo";
      if (existing.kind === "chest" && existing.storage.slots.some(Boolean))
        return "Hãy lấy hết đồ trong rương";
      if (!world.canReach(player, x, y)) return "Có vật cản";
      if (!player.inventory.plan({}, Buildings[existing.kind].cost))
        return "Túi không đủ chỗ nhận vật liệu";
      return "";
    }
    if (existing) return "Ô đã có công trình";
    if (tile.type !== Tile.GRASS && tile.type !== Tile.SAND) return "Cần đất hoặc cát trống";
    if (occupied(game, x, y)) return "Ô đang bị chiếm";
    if (!world.canReach(player, x, y)) return "Có vật cản";
    const missing = itemEntries(Buildings[mode].cost)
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
    if (mode === "remove") {
      const previous = world.structureAt(x, y);
      if (!previous || !player.inventory.exchange({}, Buildings[previous.kind].cost)) return false;
      world.removeStructure(previous);
      game.say("Đã tháo " + Buildings[previous.kind].name.toLowerCase() + " và thu hồi vật liệu.");
    } else {
      if (!player.inventory.exchange(Buildings[mode].cost, {})) return false;
      world.addStructure(createStructure(mode, x, y));
      game.progress.award(game, "builder");
      game.say(
        mode === "fire"
          ? "Đã dựng bếp. Thoát xây rồi nhấn E để thêm gỗ."
          : "Đã dựng " + Buildings[mode].name.toLowerCase() + ".",
        "#ade9ce",
      );
    }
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
