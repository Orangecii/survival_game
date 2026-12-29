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
    switch (type) {
      case Tile.WATER:
        return { label: "Uống nước", run: this.drink };
      case Tile.BUSH:
        return { label: "Hái quả", run: this.harvest };
      case Tile.TREE:
        return { label: "Chặt cây", run: this.chop };
      case Tile.FIRE:
        return { label: player.wood > 0 ? "Thêm củi (1 gỗ)" : "Cần gỗ để thêm củi", run: this.addFuel };
      default:
        return null;
    }
  },

  interact(game) {
    if (game.dead) return;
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
    tile.active = false;
    tile.regrowTime = 45;
    game.world.changingTiles.add(tile);
    game.player.food += 2;
    game.say("+2 quả mọng", "#9be37a");
  },

  chop(game, tile) {
    tile.hits++;
    tile.shake = 0.25;
    game.world.changingTiles.add(tile);
    game.player.wood++;
    game.say("+1 gỗ", "#e0b070");
    if (tile.hits >= 3) {
      tile.active = false;
      tile.regrowTime = 90;
      tile.hits = 0;
    }
  },

  addFuel(game) {
    const { player, world } = game;
    if (player.wood <= 0) {
      game.say("Bạn chưa có gỗ!", "#ff8a8a");
      return;
    }
    player.wood--;
    world.fuel = Math.min(Config.maxFuel, world.fuel + 4);
    game.say("🔥 Lửa cháy to hơn", "#ffb347");
  },

  eat(game) {
    if (game.dead) return;
    const { player } = game;
    if (player.food <= 0) {
      game.say("Hết thức ăn!", "#ff8a8a");
      return;
    }
    player.food--;
    player.hunger += 30;
    player.clampStats();
    game.say("Bạn ăn quả. Đỡ đói hơn.", "#9be37a");
  },
};
