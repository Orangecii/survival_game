import type { Game } from "../../core/Game";
import { Config } from "../../config/game.config";
import { tileCenter } from "../../world/Tile";
import type { Animal } from "../enemies/Animal";
import { Buildings } from "../../data/buildings";

export function nightNumber(g: Game) {
  return g.day - (g.hour < 6 ? 1 : 0);
}
export function bloodMoon(g: Game) {
  return g.isNight && nightNumber(g) % 7 === 0 && nightNumber(g) > 0;
}
export function siege(g: Game, a: Animal) {
  const x = Math.floor(a.x / Config.tileSize),
    y = Math.floor(a.y / Config.tileSize);
  for (const [dx, dy] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]) {
    const s = g.world.structureAt(x + dx, y + dy);
    if (!s || !(s.kind === "tower" || s.kind === "wall" || (s.kind === "gate" && !s.open)))
      continue;
    if (Math.hypot(a.x - tileCenter(s.x), a.y - tileCenter(s.y)) > 40) continue;
    a.state = "attack";
    a.warning = 0;
    if (a.cooldown > 0) return true;
    a.cooldown = 1.15;
    s.hp -= bloodMoon(g) ? 20 : 14;
    g.sound.emit("chop");
    if (s.hp <= 0) {
      g.world.removeStructure(s);
      a.repath = 0;
      g.say(Buildings[s.kind].name + " đã bị phá!", "#ff9485");
    }
    return true;
  }
  return false;
}

export class Defense {
  night = 0;
  wave = 0;
  remaining = 0;
  rewarded = false;
  shots: { x: number; y: number; tx: number; ty: number; life: number }[] = [];
  update(g: Game, dt: number) {
    this.shots = this.shots.filter((s) => (s.life -= dt) > 0);
    if (g.world.cave) return;
    const night = nightNumber(g);
    if (g.isNight && night >= 2) {
      if (this.night !== night) {
        // Khi ở hang qua hơn một đêm, đàn sói cũ trên mặt đất đã rút.
        g.enemies.animals = g.enemies.animals.filter((a) => a.kind !== "raider");
        this.night = night;
        this.wave = 0;
        this.remaining = 0;
        this.rewarded = false;
      }
      const red = bloodMoon(g);
      const waves = red ? 3 : 1;
      const since = (g.hour + 4) % 24;
      if (this.wave < waves && since >= this.wave * 3 && !g.world.onWater(g.player)) {
        const count = Math.max(1, (red ? 3 : 2) + g.rules.wave);
        const before = g.enemies.animals.length;
        for (let i = 0; i < count; i++) g.enemies.spawn(g, "raider", 150, 250);
        this.remaining += g.enemies.animals.length - before;
        if (g.enemies.animals.length > before) {
          this.wave++;
          g.sound.emit("howl");
          g.say(
            (red ? "Trăng máu" : "Đột kích") +
              ` · Đợt ${this.wave}/${waves} · Sói đỏ không sợ lửa!`,
            "#ff9188",
          );
        }
      }
      if (red && this.wave === waves && this.remaining === 0 && !this.rewarded) {
        this.rewarded = true;
        g.skills.gain(g, 35);
        const loot = { pearl: 3, crystal: 2 };
        if (!g.player.inventory.exchange({}, loot))
          g.combat.drops.push({ x: g.player.x, y: g.player.y, loot });
        g.accolade = { text: "Vượt trăng máu · 3 ngọc và 2 tinh thể", remaining: 4 };
      }
    }
    for (const s of g.world.structures.values()) {
      if (s.kind !== "trap" && s.kind !== "tower") continue;
      s.cooldown = Math.max(0, s.cooldown - dt);
      if (s.cooldown > 0) continue;
      const trap = s.kind === "trap",
        x = tileCenter(s.x),
        y = tileCenter(s.y);
      const target = g.enemies.animals.find(
        (a) => a.hp > 0 && a.attack > 0 && Math.hypot(a.x - x, a.y - y) <= (trap ? 22 : 160),
      );
      if (!target) continue;
      s.cooldown = trap ? 0.9 : 1.3;
      if (!trap) this.shots.push({ x, y, tx: target.x, ty: target.y, life: 0.16 });
      g.combat.damage(g, target, (trap ? 32 : 17) * s.level, 0, 0, false);
    }
  }
}
