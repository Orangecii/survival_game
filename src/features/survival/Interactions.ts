import { Config } from "../../config/game.config";
import type { Game } from "../../core/Game";
import { farmHint, tend } from "../farming/Farming";
import { region } from "../environment/Environment";
import { restCost } from "../../data/buildings";
import { Items, itemEntries, type ItemAmounts, type ItemId } from "../../data/items";
import type { Point } from "../../utils/math";
import { Tile, tileCenter, type TileState, type TileType } from "../../world/Tile";
import type { Player } from "../player/Player";
import { rest, useGate } from "../building/BuildingSystem";
import type { Fire, Structure } from "../building/Structure";
import type { Inventory } from "../inventory/Inventory";

interface Target extends Point {
  label: string;
  run: () => void | Inventory;
}

function fireTarget(game: Game, x: number, y: number, fire: Fire): Target {
  const bag = game.player.inventory;
  const alternate = bag.held?.id === "relic";
  if (fire === game.world.camp && (alternate || bag.held?.id === "beacon") && !game.progress.won) {
    return {
      x,
      y,
      label: alternate ? "Dẫn đoàn về bằng la bàn" : "Thắp đèn hiệu",
      run: () => {
        const next = game.progress.next;
        if (next && next.id !== "rescue")
          return game.say("Cần hoàn thành trước · " + next.title + " (N)");
        if (fire.fuel <= 0) return game.say("Chọn gỗ rồi nhấn E để nhóm lửa trước.");
        bag.removeOne(bag.selected);
        game.voyage.ending = alternate;
        game.progress.mark(game, "rescue");
        game.say(alternate ? "La bàn đã chỉ đường về!" : "Đội cứu hộ đã nhận tín hiệu!", "#ffdd92");
      },
    };
  }
  if (bag.held?.id === "meat")
    return { x, y, label: "Nướng thịt", run: () => Interactions.cook(game, fire) };
  const label = bag.count("wood")
    ? fire.fuel > 0
      ? "Thêm củi (1 gỗ)"
      : "Nhóm lửa (1 gỗ)"
    : "Cần gỗ để thêm củi";
  return { x, y, label, run: () => Interactions.addFuel(game, fire) };
}

function structureTarget(game: Game, structure: Structure): Target | null {
  const { x, y } = structure;
  switch (structure.kind) {
    case "fire":
      return fireTarget(game, x, y, structure.fire);
    case "plot":
    case "coop":
      return { x, y, label: farmHint(structure), run: () => tend(game, structure) };
    case "tent":
      return {
        x,
        y,
        label: `Nghỉ tại lều (−${restCost} no, −${restCost} nước)`,
        run: () => rest(game),
      };
    case "gate":
      return {
        x,
        y,
        label: structure.open ? "Đóng cổng" : "Mở cổng",
        run: () => useGate(game, structure),
      };
    case "chest":
      return { x, y, label: "Mở rương", run: () => structure.storage };
    case "bed":
      return {
        x,
        y,
        label: "Nghỉ trên giường · −8 no và nước",
        run: () => {
          const p = game.player;
          if (p.energy >= 100 && p.hp >= 100) return game.say("Đã đầy sức.");
          if (p.hunger <= 8 || p.thirst <= 8) return game.say("Cần ăn uống trước khi nghỉ.");
          p.hunger -= 8;
          p.thirst -= 8;
          p.hp += 25 * structure.level;
          p.energy += 60 * structure.level;
          game.say("Bạn đã hồi máu và năng lượng.");
        },
      };
    case "bench":
      return {
        x,
        y,
        label: "Sửa đồ · 1 đá / C chế tạo",
        run: () => {
          const bag = game.player.inventory,
            item = bag.held;
          if (!item?.durability) return game.say("Cầm dụng cụ cần sửa hoặc nhấn C để chế đồ.");
          const max = Items[item.id].durability!;
          if (item.durability === max) return game.say("Độ bền đã đầy.");
          if (!bag.exchange({ stone: 1 }, {})) return game.say("Cần 1 đá để sửa.");
          bag.held!.durability = Math.min(max, item.durability + 8 * structure.level);
          bag.changed.emit();
          game.say("Đã sửa " + Items[item.id].name);
        },
      };
    case "tower":
    case "trap":
    case "wall":
      return null;
  }
}

export const Interactions = {
  // Gợi ý trên màn hình và phím tương tác dùng chung cách chọn mục tiêu.
  findTarget(game: Game): Target | null {
    const { player, world, combat } = game;
    const drop = combat.drops.find(
      (item) =>
        Math.hypot(item.x - player.x, item.y - player.y) < 42 &&
        world.clearPath(player, item, 1, false, player.sailing),
    );
    if (drop) {
      return {
        x: Math.floor(drop.x / Config.tileSize),
        y: Math.floor(drop.y / Config.tileSize),
        label: "Nhặt chiến lợi phẩm",
        run() {
          if (Interactions.collect(game, drop.loot))
            combat.drops.splice(combat.drops.indexOf(drop), 1);
        },
      };
    }
    const special = game.events.target(game) ?? game.voyage.target(game);
    if (special) return special;
    const fx = player.x + player.dir.x * 20;
    const fy = player.y + player.dir.y * 20;
    const column = Math.floor(player.x / Config.tileSize);
    const row = Math.floor(player.y / Config.tileSize);
    let best: Target | null = null;
    let closest = 44;
    for (let y = row - 1; y <= row + 1; y++) {
      for (let x = column - 1; x <= column + 1; x++) {
        const tile = world.tiles[y]?.[x];
        if (!tile?.active) continue;
        const distance = Math.hypot(tileCenter(x) - fx, tileCenter(y) - fy);
        if (distance >= closest || !world.canReach(player, x, y, player.sailing)) continue;
        if (tile.type === Tile.PORTAL) {
          best = {
            x,
            y,
            label: world.cave ? "Trở về đảo" : "Vào hang tinh thể",
            run: () => game.travel(),
          };
          closest = distance;
          continue;
        }
        const structure = world.structureAt(x, y);
        if (structure || tile.type === Tile.FIRE) {
          const target = structure
            ? structureTarget(game, structure)
            : fireTarget(game, x, y, world.camp);
          if (target) {
            best = target;
            closest = distance;
          }
          continue;
        }
        const sea = tile.type === Tile.WATER ? game.voyage.water(game, x, y) : null;
        if (sea) {
          best = sea;
          closest = distance;
          continue;
        }
        const action = this.actionFor(tile.type, player);
        if (!action) continue;
        best = { x, y, label: action.label, run: () => action.run(game, tile) };
        closest = distance;
      }
    }
    return best;
  },

  actionFor(type: TileType, player: Player) {
    const bag = player.inventory;
    switch (type) {
      case Tile.WATER:
        return { label: "Uống nước", run: this.drink };
      case Tile.BUSH:
        return { label: "Hái quả", run: this.harvest };
      case Tile.TREE:
        return { label: bag.held?.id === "axe" ? "Đốn bằng rìu" : "Chặt cây", run: this.chop };
      case Tile.IRON:
      case Tile.CRYSTAL:
        return {
          label:
            bag.held?.id !== "pick"
              ? "Cần cầm cuốc đá"
              : type === Tile.IRON
                ? "Đào quặng sắt"
                : "Đào tinh thể",
          run: this.mine,
        };
      case Tile.ROCK:
        return {
          label: bag.held?.id === "pick" ? "Khai thác đá và than" : "Nhặt đá",
          run: this.mine,
        };
      default:
        return null;
    }
  },

  interact(game: Game) {
    if (game.dead || game.paused) return;
    const target = this.findTarget(game);
    if (!target) return;
    const storage = target.run();
    game.player.clampStats();
    return storage;
  },

  drink(game: Game) {
    const { player } = game;
    if (player.drinkCooldown > 0) return;
    player.thirst += 22;
    player.drinkCooldown = 0.35;
    game.say("Bạn uống nước.", "#7cc4ff");
  },

  harvest(game: Game, tile: TileState) {
    if (!Interactions.collect(game, { food: region(game.player) === "grove" ? 3 : 2, herb: 1 }))
      return;
    game.world.deplete(tile, 45);
  },

  collect(game: Game, loot: ItemAmounts, tool: ItemId | null = null) {
    const bag = game.player.inventory;
    if (!bag.exchange({}, loot)) {
      game.say("Túi đầy. Nhấn I để sắp xếp đồ.", "#ffbf78");
      return false;
    }
    const gains = itemEntries(loot).map(([id, n]) => "+" + n + " " + Items[id].name.toLowerCase());
    game.skills.gain(game, 4);
    if (tool && game.skills.shouldWear() && bag.wearTool())
      gains.push(Items[tool].name + " đã hỏng");
    game.say(gains.join(" · "), "#a7ed97");
    return true;
  },

  chop(game: Game, tile: TileState) {
    const axe = game.player.inventory.held?.id === "axe";
    const wood = axe ? 3 - tile.hits : 1;
    const loot: ItemAmounts = { wood };
    if (tile.hits + wood >= 3) loot.fiber = region(game.player) === "pine" ? 2 : 1;
    if (!Interactions.collect(game, loot, axe ? "axe" : null)) return;
    game.sound.emit("chop");
    game.progress.logs += wood;
    if (game.progress.logs >= 3) game.progress.mark(game, "wood");
    tile.hits += wood;
    tile.shake = 0.25;
    game.world.changingTiles.add(tile);
    if (tile.hits >= 3) game.world.deplete(tile, 90);
  },

  mine(game: Game, tile: TileState) {
    const pick = game.player.inventory.held?.id === "pick";
    const ore = tile.type === Tile.IRON || tile.type === Tile.CRYSTAL;
    if (ore && !pick) return game.say("Hãy cầm cuốc đá để khai thác.");
    const loot: ItemAmounts =
      tile.type === Tile.IRON
        ? { iron: 2 }
        : tile.type === Tile.CRYSTAL
          ? { crystal: 1 }
          : pick
            ? { stone: 4, coal: 1 }
            : { stone: 2 };
    if (!Interactions.collect(game, loot, pick ? "pick" : null)) return;
    game.sound.emit("chop");
    game.world.deplete(tile, 75);
  },

  cook(game: Game, fire: Fire) {
    if (fire.fuel <= 0) return game.say("Chọn gỗ rồi nhấn E để nhóm lửa.", "#ffbf78");
    const bag = game.player.inventory;
    if (!bag.exchange({ meat: 1 }, { roast: 1 }))
      return game.say("Cần chỗ trống cho thịt nướng.", "#ffbf78");
    game.say("+1 thịt nướng · Cầm thịt và nhấn F để ăn.", "#ffdc93");
  },

  addFuel(game: Game, fire: Fire) {
    const { player } = game;
    if (fire.fuel >= Config.maxFuel) return game.say("Lửa trại đã đầy nhiên liệu.");
    if (!player.inventory.exchange({ wood: 1 }, {})) {
      game.say("Bạn chưa có gỗ!", "#ff8a8a");
      return;
    }
    fire.fuel = Math.min(Config.maxFuel, fire.fuel + 4);
    game.say("🔥 Lửa cháy to hơn", "#ffb347");
  },

  eat(game: Game) {
    if (game.dead || game.paused) return;
    const index = game.player.inventory.slots.findIndex((slot) => slot?.id === "food");
    if (index < 0) return game.say("Hết thức ăn!", "#ff8a8a");
    this.use(game, index);
  },

  use(game: Game, index: number) {
    if (game.dead) return;
    const { player } = game;
    const slot = player.inventory.slots[index];
    if (!slot) return game.say("Ô này đang trống.");
    const item = Items[slot.id];
    if (!item.stat) return game.say(item.info);
    if (item.stat === "hp" && player.hp >= Config.maxStat) return game.say("Máu đã đầy.");
    player.inventory.removeOne(index);
    player[item.stat] += item.gain;
    player.clampStats();
    game.say(
      item.stat === "hp" ? "Đã hồi máu." : "Đã ăn " + item.name.toLowerCase() + ".",
      "#9be37a",
    );
  },
};
