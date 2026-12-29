"use strict";

const Interactions = {
  // Gợi ý trên màn hình và phím tương tác dùng chung cách chọn mục tiêu.
  findTarget({ player, world }) {
    const fx = player.x + player.dir.x * 20;
    const fy = player.y + player.dir.y * 20;
    const column = Math.floor(player.x / Config.tileSize);
    const row = Math.floor(player.y / Config.tileSize);
    let best = null;
    let closest = 44;
    for (let y = row - 1; y <= row + 1; y++) {
      for (let x = column - 1; x <= column + 1; x++) {
        const tile = world.tiles[y]?.[x];
        if (!tile?.active) continue;
        const distance = Math.hypot(tileCenter(x) - fx, tileCenter(y) - fy);
        if (distance >= closest) continue;
        const action = this.actionFor(tile.type, player);
        if (!action) continue;
        best = { x, y, tile, ...action };
        closest = distance;
      }
    }
    return best;
  },

  actionFor(type, player) {
    const bag = player.inventory;
    switch (type) {
      case Tile.WATER:
        return { label: "Uống nước", run: this.drink };
      case Tile.BUSH:
        return { label: "Hái quả", run: this.harvest };
      case Tile.TREE:
        return { label: bag.held?.id === "axe" ? "Đốn bằng rìu" : "Chặt cây", run: this.chop };
      case Tile.ROCK:
        return { label: bag.held?.id === "pick" ? "Khai thác đá và than" : "Nhặt đá", run: this.mine };
      case Tile.FIRE:
        return {
          label: bag.count("wood") > 0 ? "Thêm củi (1 gỗ)" : "Cần gỗ để thêm củi",
          run: this.addFuel,
        };
      default:
        return null;
    }
  },

  interact(game) {
    if (game.dead || game.paused) return;
    const target = this.findTarget(game);
    if (!target) return;
    target.run(game, target.tile);
    game.player.clampStats();
  },

  drink(game) {
    const { player } = game;
    if (player.drinkCooldown > 0) return;
    player.thirst += 22;
    player.drinkCooldown = 0.35;
    game.say("Bạn uống nước.", "#7cc4ff");
  },

  harvest(game, tile) {
    if (!Interactions.collect(game, { food: 2, herb: 1 })) return;
    game.world.deplete(tile, 45);
  },

  collect(game, loot, tool = null) {
    const bag = game.player.inventory;
    if (!bag.exchange({}, loot)) {
      game.say("Túi đầy. Nhấn I để sắp xếp đồ.", "#ffbf78");
      return false;
    }
    const gains = Object.entries(loot).map(([id, n]) => "+" + n + " " + Items[id].name.toLowerCase());
    if (tool && bag.wearTool()) gains.push(Items[tool].name + " đã hỏng");
    game.say(gains.join(" · "), "#a7ed97");
    return true;
  },

  chop(game, tile) {
    const axe = game.player.inventory.held?.id === "axe";
    const wood = axe ? 3 - tile.hits : 1;
    const loot = { wood };
    if (tile.hits + wood >= 3) loot.fiber = 1;
    if (!Interactions.collect(game, loot, axe ? "axe" : null)) return;
    tile.hits += wood;
    tile.shake = 0.25;
    game.world.changingTiles.add(tile);
    if (tile.hits >= 3) game.world.deplete(tile, 90);
  },

  mine(game, tile) {
    const pick = game.player.inventory.held?.id === "pick";
    const loot = pick ? { stone: 4, coal: 1 } : { stone: 2 };
    if (!Interactions.collect(game, loot, pick ? "pick" : null)) return;
    game.world.deplete(tile, 75);
  },

  addFuel(game) {
    const { player, world } = game;
    if (!player.inventory.exchange({ wood: 1 }, {})) {
      game.say("Bạn chưa có gỗ!", "#ff8a8a");
      return;
    }
    world.fuel = Math.min(Config.maxFuel, world.fuel + 4);
    game.say("🔥 Lửa cháy to hơn", "#ffb347");
  },

  eat(game) {
    if (game.dead || game.paused) return;
    const index = game.player.inventory.slots.findIndex((slot) => slot?.id === "food");
    if (index < 0) return game.say("Hết thức ăn!", "#ff8a8a");
    this.use(game, index);
  },

  use(game, index) {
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
    game.say(slot.id === "food" ? "Bạn đã ăn quả mọng." : "Đã băng vết thương.", "#9be37a");
  },
};
