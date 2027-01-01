import { siege } from "../defense/Defense";
import { CombatConfig } from "../../config/combat.config";

import { Config } from "../../config/game.config";
import type { Game } from "../../core/Game";
import type { AnimalKind } from "../../data/enemies";
import type { Point } from "../../utils/math";
import { tileCenter } from "../../world/Tile";
import type { World } from "../../world/World";
import { createAnimal, type Animal } from "./Animal";
import { approach } from "./Movement";

export class EnemySystem {
  animals: Animal[] = [];
  wolfTimer = 6;
  wildlifeTimer = 0;

  spawn(game: Game, kind: AnimalKind, min: number, max: number) {
    const { player, world } = game;
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = min + Math.random() * (max - min);
      const x = tileCenter(Math.floor((player.x + Math.cos(angle) * radius) / Config.tileSize));
      const y = tileCenter(Math.floor((player.y + Math.sin(angle) * radius) / Config.tileSize));
      if (world.blocked(x, y, 10) || this.animals.some((a) => Math.hypot(a.x - x, a.y - y) < 64))
        continue;
      if (kind === "wolf" && world.distanceToFire({ x, y }) < Config.safeRadius) continue;
      this.animals.push(createAnimal(kind, x, y, game.day));
      if (kind === "wolf") {
        game.sound.emit("howl");
        game.say("Có tiếng sói tru…", "#ffb3b3");
      }
      break;
    }
  }

  update(game: Game, seconds: number) {
    const { player } = game;
    if (game.world.cave) {
      this.animals = this.animals.filter((a) => a.hp > 0);
    } else {
      this.animals = this.animals.filter(
        (a) =>
          a.hp > 0 &&
          (a.kind === "raider"
            ? game.isNight
            : (game.isNight || a.kind !== "wolf") &&
              Math.hypot(a.x - player.x, a.y - player.y) < 740),
      );
      if (game.isNight) {
        if (!this.animals.some((a) => a.kind === "wolf")) this.wolfTimer -= seconds;
        if (this.wolfTimer <= 0) {
          this.spawn(game, "wolf", 270, 360);
          this.wolfTimer = 12;
        }
      } else {
        this.wolfTimer = 6;
        this.wildlifeTimer -= seconds;
        if (this.wildlifeTimer <= 0) {
          const first = game.clock < 1;
          const rabbits = this.animals.filter((a) => a.kind === "rabbit").length;
          for (let i = rabbits; i < 2; i++)
            this.spawn(game, "rabbit", first ? 125 : 230, first ? 200 : 350);
          if (!this.animals.some((a) => a.kind === "boar")) this.spawn(game, "boar", 185, 260);
          this.wildlifeTimer = 12;
        }
      }
    }
    for (const animal of this.animals) {
      const { x, y } = animal;
      this.act(game, animal, seconds);
      animal.walk += Math.hypot(x - animal.x, y - animal.y);
      if (game.dead) break;
    }
  }

  // Đi tuần hoặc chọn một điểm lùi xa nguồn nguy hiểm, tránh lao vào cây.
  wander(world: World, a: Animal, seconds: number, threat: Point | null = null) {
    const state = threat ? "flee" : "roam";
    if (a.state !== state || a.timer <= 0) {
      a.state = state;
      a.repath = 0;
      a.goal = null;
      a.timer = threat ? 0.45 : 1.5 + Math.random() * 2;
      const angle = threat
        ? Math.atan2(a.y - threat.y, a.x - threat.x)
        : Math.random() * Math.PI * 2;
      for (const offset of [0, 0.55, -0.55, 1.1, -1.1, 1.55, -1.55]) {
        const r = threat ? 78 : 52;
        const goal = {
          x: a.x + Math.cos(angle + offset) * r,
          y: a.y + Math.sin(angle + offset) * r,
        };
        if (!world.blocked(goal.x, goal.y, a.half)) {
          a.goal = goal;
          break;
        }
      }
    }
    if (a.goal) approach(world, a, a.goal, threat ? a.speed : 26, seconds);
  }

  act(game: Game, a: Animal, seconds: number) {
    const { world, player } = game;
    for (const k of ["timer", "hit", "cooldown", "alert", "repath"] as const)
      a[k] = Math.max(0, a[k] - seconds);
    if (a.hit > 0) return;
    const d = Math.hypot(player.x - a.x, player.y - a.y);
    if (a.kind === "rabbit") {
      if (d < 90) a.alert = 1.4;
      this.wander(world, a, seconds, a.alert > 0 ? player : null);
      return;
    }

    if (a.kind === "bat" || a.kind === "guardian") {
      const boss = a.kind === "guardian";
      const reach = boss ? CombatConfig.guardianReach : CombatConfig.biteReach;
      if (a.warning > 0) {
        a.warning = Math.max(0, a.warning - seconds);
        if (!a.warning) {
          a.cooldown = boss ? 2.4 : 1.3;
          if (d <= reach && world.clearPath(a, player)) game.combat.bite(game, a);
        }
      } else if (d <= (boss ? 56 : 25) && world.clearPath(a, player)) {
        a.state = "attack";
        if (a.cooldown <= 0) a.warning = boss ? 0.95 : 0.32;
      } else if (d < (boss ? 230 : 180) || a.alert > 0) {
        a.state = "chase";
        approach(world, a, player, a.speed, seconds);
      } else if (!boss) this.wander(world, a, seconds);
      return;
    }
    if (a.kind === "raider") {
      if (siege(game, a)) return;
      a.alert = 6;
    }
    const wolf = a.kind === "wolf";
    const fire = wolf ? world.nearestFire(a) : undefined;
    if (
      fire &&
      (world.distanceToFire(a) < Config.safeRadius ||
        world.distanceToFire(player) < Config.safeRadius)
    ) {
      a.warning = 0;
      if (world.distanceToFire(a) < Config.safeRadius + 50) this.wander(world, a, seconds, fire);
      else a.state = "guard";
      return;
    }
    if (d < (wolf ? 410 : 62)) a.alert = 5;
    if (a.warning > 0) {
      a.warning = Math.max(0, a.warning - seconds);
      if (a.warning === 0) {
        a.cooldown = 1.5;
        if (d <= CombatConfig.biteReach && world.clearPath(a, player)) game.combat.bite(game, a);
      }
      return;
    }
    if (a.alert <= 0) {
      this.wander(world, a, seconds);
    } else if (d <= 29 && world.clearPath(a, player)) {
      a.face = player.x > a.x ? 1 : -1;
      a.state = "attack";
      if (a.cooldown <= 0) a.warning = wolf ? 0.38 : 0.55;
    } else {
      if (a.state !== "chase") a.repath = 0;
      a.state = "chase";
      approach(world, a, player, a.speed, seconds, wolf && world.distanceToFire(a) < 420);
    }
  }
}
