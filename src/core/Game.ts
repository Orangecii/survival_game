import { Skills } from "../features/skills/Skills";
import { Defense } from "../features/defense/Defense";
import { Voyage } from "../features/adventure/Voyage";
import { Events } from "../features/adventure/Events";
import { modes, type Mode } from "../data/modes";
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
import { skyAt, type Weather } from "../features/environment/Environment";
import { Progress } from "../features/progress/Progress";
import { createAnimal } from "../features/enemies/Animal";
import { tileCenter } from "../world/Tile";
import { exitCell } from "../world/Cavern";
import type { Point } from "../utils/math";
import { EventBus } from "./EventBus";

export class Area {
  readonly combat = new CombatSystem();
  readonly enemies = new EnemySystem();
  constructor(readonly world: World) {}
}

// Mỗi ván sở hữu toàn bộ trạng thái của nó, độc lập với Canvas và bàn phím.
export class Game {
  readonly skills = new Skills();
  readonly defense = new Defense();
  readonly voyage = new Voyage();
  readonly events = new Events();
  readonly sound = new EventBus<"howl" | "chop" | "catch" | "build" | "swing">();
  get rules() {
    return modes[this.mode];
  }
  readonly player = new Player();
  readonly surface: Area;
  cavern?: Area;
  returnPoint?: Point;
  readonly building = new BuildingSystem();
  readonly progress = new Progress();
  accolade = { text: "", remaining: 0 };
  get current() {
    return this.returnPoint && this.cavern ? this.cavern : this.surface;
  }
  get world() {
    return this.current.world;
  }
  get combat() {
    return this.current.combat;
  }
  get enemies() {
    return this.current.enemies;
  }
  get weather(): Weather {
    return this.world.cave
      ? "cave"
      : this.events.kind === "storm"
        ? "rain"
        : skyAt(this.time, this.world.seed);
  }

  travel() {
    if (this.dead || this.paused) return;
    const p = this.player;
    if (p.sailing) return this.say("Nhấn V cất bè trước khi vào hang.");
    this.voyage.cast = null;
    if (this.returnPoint) {
      p.x = this.returnPoint.x;
      p.y = this.returnPoint.y;
      this.returnPoint = undefined;
      this.say("Đã trở lại mặt đảo.");
    } else {
      if (!this.cavern) {
        this.cavern = new Area(new World(this.world.seed, true));
        for (const dx of [-6, 2, 11]) {
          this.cavern.enemies.animals.push(
            createAnimal(
              dx === 11 ? "guardian" : "bat",
              tileCenter(Config.spawn.x + dx),
              tileCenter(Config.spawn.y),
            ),
          );
        }
      }
      this.returnPoint = { x: p.x, y: p.y };
      p.x = tileCenter(exitCell.x + 1);
      p.y = tileCenter(exitCell.y);
      this.progress.mark(this, "cave");
      this.say("Hang tinh thể · Lối về ở phía tây. Cầm đuốc để soi đường.");
    }
    this.building.mode = null;
    p.dir = { x: 1, y: 0 };
  }
  readonly ended = new EventBus();
  paused = false;
  time = 6;
  clock = 0;
  message = { text: "Bạn tỉnh dậy trên đảo hoang. Hãy sống sót!", color: "#fff", remaining: 2.6 };

  constructor(
    seed?: number,
    readonly discoveries = new Discoveries(),
    readonly mode: Mode = "normal",
  ) {
    this.surface = new Area(new World(seed));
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
    this.accolade.remaining = Math.max(0, this.accolade.remaining - seconds);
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
        this.player.sailing,
      );
    } else {
      running = movePlayer(this.player, this.world, movement, seconds);
    }
    this.events.update(this, seconds);
    this.voyage.update(this);
    updateSurvival(this.player, this.world, running, hours, this.weather, this);
    this.surface.world.update(
      seconds,
      hours,
      this.events.kind === "storm" || skyAt(this.time, this.world.seed) === "rain",
      this.returnPoint ?? this.player,
    );
    this.cavern?.world.update(seconds, hours);
    if (this.time >= 30 && !this.dead) this.progress.award(this, "dawn");
    this.combat.update(this, seconds);
    if (!this.dead) this.defense.update(this, seconds);
    if (!this.dead) this.enemies.update(this, seconds);
    this.combat.dashing = Math.max(0, this.combat.dashing - seconds);
    if (this.mode === "sandbox")
      this.player.hp = this.player.hunger = this.player.thirst = this.player.energy = 100;
    this.player.clampStats();
    if (this.dead) {
      this.building.mode = null;
      this.ended.emit();
    }
  }
}
