import { Config } from "../../config/game.config";
import { tileCenter } from "../../world/Tile";
import { Inventory } from "../inventory/Inventory";

export class Player {
  x = tileCenter(Config.spawn.x);
  y = tileCenter(Config.spawn.y);
  dir = { x: 0, y: 1 };
  sailing = false;
  moving = false;
  walk = 0;

  hp: number = Config.maxStat;
  hunger: number = Config.maxStat;
  thirst: number = Config.maxStat;
  energy: number = Config.maxStat;
  inventory = new Inventory();
  drinkCooldown = 0;

  clampStats() {
    for (const key of ["hp", "hunger", "thirst", "energy"] as const) {
      this[key] = Math.max(0, Math.min(Config.maxStat, this[key]));
    }
  }
}
