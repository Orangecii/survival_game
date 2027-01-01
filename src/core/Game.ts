import { CombatConfig } from "../config/combat.config";

import { Config } from "../config/game.config";
import { BuildingSystem } from "../features/building/BuildingSystem";
import { CombatSystem } from "../features/combat/CombatSystem";
import { Discoveries } from "../features/discovery/Discoveries";
import { EnemySystem } from "../features/enemies/EnemySystem";
import { Player } from "../features/player/Player";
import { movePlayer, type Movement } from "../features/player/PlayerController";
import { updateSurvival } from "../features/survival/SurvivalSystem";
import { World } from "../world/World";
import { EventBus } from "./EventBus";

// Mỗi ván sở hữu toàn bộ trạng thái của nó, độc lập với Canvas và bàn phím.
export class Game {
  readonly player = new Player();
  readonly world: World;
  readonly combat = new CombatSystem();
  readonly building = new BuildingSystem();
  readonly enemies = new EnemySystem();
  readonly ended = new EventBus();
  paused = false;
  time = 6;
  clock = 0;
  message = { text: "Bạn tỉnh dậy trên đảo hoang. Hãy sống sót!", color: "#fff", remaining: 2.6 };

  constructor(
    seed?: number,
    readonly discoveries = new Discoveries(),
  ) {
    this.world = new World(seed);
    const bag = this.player.inventory;
    discoveries.recordInventory(bag);
    bag.changed.subscribe(() => discoveries.recordInventory(bag));
  }

  get day() {
    return Math.floor(this.time / 24) + 1;
  }

  get hour() {
    return this.time % 24;
  }

  get isNight() {
    return this.hour >= 20 || this.hour < 6;
  }

  get dead() {
    return this.player.hp <= 0;
  }

  say(text: string, color = "#fff") {
    this.message = { text, color, remaining: 2.6 };
  }

  update(seconds: number, movement: Movement) {
    if (this.paused) return;
    this.clock += seconds;
    if (this.message.remaining > 0) this.message.remaining -= seconds;
    if (this.player.drinkCooldown > 0) this.player.drinkCooldown -= seconds;
    if (this.dead) return;

    const hours = seconds / Config.secondsPerHour;
    this.time += hours;
    let running = false;
    if (this.combat.dashing > 0) {
      const step = Math.min(seconds, this.combat.dashing) * CombatConfig.dodgeSpeed;
      this.world.move(
        this.player,
        this.player.dir.x * step,
        this.player.dir.y * step,
        Config.playerHalfSize,
      );
    } else {
      running = movePlayer(this.player, this.world, movement, seconds);
    }
    updateSurvival(this.player, this.world, running, hours);
    this.world.update(seconds, hours);
    this.combat.update(this, seconds);
    if (!this.dead) this.enemies.update(this, seconds);
    this.combat.dashing = Math.max(0, this.combat.dashing - seconds);
    this.player.clampStats();
    if (this.dead) {
      this.building.mode = null;
      this.ended.emit();
    }
  }
}
