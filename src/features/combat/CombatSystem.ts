import { CombatConfig } from "../../config/combat.config";

import { Config } from "../../config/game.config";
import type { Game } from "../../core/Game";
import { Items, type ItemAmounts } from "../../data/items";
import { Weapons, type WeaponId } from "../../data/weapons";
import type { Point } from "../../utils/math";
import type { Animal } from "../enemies/Animal";
import { equippedWeapon, nearestTarget, meleeTargets } from "./WeaponSystem";

interface Swing extends Point {
  id: WeaponId;
  time: number;
}
interface Arrow extends Point {
  dx: number;
  dy: number;
  range: number;
}
interface Drop extends Point {
  loot: ItemAmounts;
}
interface Popup extends Point {
  time: number;
  text: string;
  player?: boolean;
}

export class CombatSystem {
  cooldown = 0;
  delay = 0;
  dodgeCooldown = 0;
  dashing = 0;
  hurt = 0;
  swing: Swing | null = null;
  arrows: Arrow[] = [];
  drops: Drop[] = [];
  popups: Popup[] = [];

  dodgeDelay(game: Game) {
    return CombatConfig.dodgeCooldown * (game.skills.has("agile") ? 0.6 : 1);
  }
  dodge(game: Game, movement: Point) {
    if (game.dead || game.paused || this.dodgeCooldown > 0) return;
    const p = game.player;
    if (p.energy < CombatConfig.dodgeCost)
      return game.say("Cần " + CombatConfig.dodgeCost + " năng lượng để né.", "#ffbf78");
    const length = Math.hypot(movement.x, movement.y);
    if (length) p.dir = { x: movement.x / length, y: movement.y / length };
    p.energy -= CombatConfig.dodgeCost;
    this.dashing = CombatConfig.dodgeDuration;
    this.dodgeCooldown = this.dodgeDelay(game);
  }

  attack(game: Game, aim?: Point) {
    if (game.dead || game.paused || this.cooldown > 0 || this.dashing > 0) return;
    const { player } = game;
    const bag = player.inventory;
    const id = equippedWeapon(player);
    const weapon = Weapons[id];
    if (player.energy < weapon.energy) return game.say("Không đủ năng lượng!", "#ffbf78");

    // J tự ngắm mục tiêu gần nhất trong tầm với. Chuột luôn ưu tiên hướng đã chọn.
    const target = aim ?? nearestTarget(game, weapon.reach);
    if (!target && id === "bow") return game.say("Không có mục tiêu. Nhấp chuột để ngắm.");
    if (id === "bow" && !bag.exchange({ arrow: 1 }, {}))
      return game.say("Hết tên! Nhấn C để chế thêm.", "#ffbf78");

    if (target) {
      const dx = target.x - player.x,
        dy = target.y - player.y;
      const length = Math.hypot(dx, dy);
      if (length) player.dir = { x: dx / length, y: dy / length };
    }
    const dir = player.dir;
    game.sound.emit("swing");
    this.cooldown = this.delay = weapon.delay;
    player.energy -= weapon.energy;
    this.swing = { x: dir.x, y: dir.y, id, time: CombatConfig.swingDuration };
    if (id === "bow") {
      this.arrows.push({ x: player.x, y: player.y, dx: dir.x, dy: dir.y, range: weapon.reach });
    } else {
      const hits = meleeTargets(game, dir, weapon.reach, id === "sword");
      if (!hits.length) return;
      for (const victim of hits) this.damage(game, victim, weapon.damage, dir.x, dir.y);
    }
    if (id !== "fist" && game.skills.shouldWear() && bag.wearTool())
      game.say(Items[id].name + " đã hỏng.", "#ffbf78");
  }

  damage(game: Game, animal: Animal, amount: number, dx: number, dy: number, weapon = true) {
    if (animal.hp <= 0) return;
    if (weapon && game.skills.has("power")) amount = Math.round(amount * 1.25);
    if (weapon && game.skills.has("critical") && Math.random() < 0.2) amount *= 2;
    animal.hp = Math.max(0, animal.hp - amount);
    animal.alert = 6;
    animal.hit = 0.16;
    animal.repath = 0;
    if (animal.kind !== "guardian") animal.warning = 0;
    this.popups.push({
      x: animal.x,
      y: animal.y,
      text: "−" + amount,
      time: CombatConfig.popupDuration,
    });
    if (animal.hp > 0) {
      if (animal.kind !== "guardian") game.world.move(animal, dx * 13, dy * 13, animal.half);
      return;
    }
    game.skills.gain(game, animal.kind === "guardian" ? 40 : 12);
    if (animal.kind === "raider") game.defense.remaining = Math.max(0, game.defense.remaining - 1);
    if (++game.progress.kills >= 5) game.progress.award(game, "hunter");
    if (animal.kind === "guardian") game.progress.mark(game, "guardian");
    this.drops.push({ x: animal.x, y: animal.y, loot: animal.loot });
    game.say("Hạ " + animal.name.toLowerCase() + " · Đến gần và nhấn E để nhặt đồ.", "#ffdc93");
  }

  bite(game: Game, animal: Animal) {
    if (game.mode === "sandbox" || this.dashing > 0 || this.hurt > 0) return;
    const p = game.player;
    const bag = p.inventory;
    const armor = bag.slots.findIndex((s) => s?.id === "armor");
    const damage = Math.round(
      game.rules.damage * animal.attack * (armor >= 0 ? 1 - CombatConfig.armorReduction : 1),
    );
    const broken = armor >= 0 && bag.wearTool(armor);
    this.hurt = CombatConfig.damageCooldown;
    p.hp -= damage;
    const dx = p.x - animal.x,
      dy = p.y - animal.y;
    const length = Math.hypot(dx, dy) || 1;
    game.world.move(p, (dx / length) * 25, (dy / length) * 25, Config.playerHalfSize, p.sailing);
    game.say(
      animal.name + " tấn công! −" + damage + " máu" + (broken ? " · Giáp đã hỏng." : ""),
      "#ff9696",
    );
    this.popups.push({
      x: p.x,
      y: p.y,
      text: "−" + damage,
      time: CombatConfig.popupDuration,
      player: true,
    });
  }

  fly(game: Game, arrow: Arrow, seconds: number) {
    // Chia nhỏ quãng bay để tên không nhảy qua cây hay con vật ở FPS thấp.
    let travel = Math.min(arrow.range, seconds * CombatConfig.arrowSpeed);
    while (travel > 0) {
      const step = Math.min(4, travel);
      arrow.x += step * arrow.dx;
      arrow.y += step * arrow.dy;
      arrow.range -= step;
      travel -= step;
      if (game.world.blocked(arrow.x, arrow.y, 1, true)) return false;
      const victim = game.enemies.animals.find(
        (a) => a.hp > 0 && Math.hypot(a.x - arrow.x, a.y - arrow.y) <= a.half + 4,
      );
      if (victim) {
        this.damage(game, victim, Weapons.bow.damage, arrow.dx, arrow.dy);
        return false;
      }
    }
    return arrow.range > 0;
  }

  update(game: Game, seconds: number) {
    for (const k of ["cooldown", "dodgeCooldown", "hurt"] as const)
      this[k] = Math.max(0, this[k] - seconds);
    if (this.swing && (this.swing.time -= seconds) <= 0) this.swing = null;
    this.popups = this.popups.filter((p) => (p.time -= seconds) > 0);
    this.arrows = this.arrows.filter((arrow) => this.fly(game, arrow, seconds));
  }
}
