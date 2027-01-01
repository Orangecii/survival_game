import { Config } from "../../config/game.config";
import type { Game } from "../../core/Game";
import type { Point } from "../../utils/math";
import { mulberry } from "../../utils/random";
import { Tile } from "../../world/Tile";
import { nearby, type Action } from "./Voyage";
export const incidents = {
  storm: "Bão biển",
  fire: "Cháy rừng",
  wreck: "Tàu đắm",
  crate: "Thùng trôi",
};
export type Incident = keyof typeof incidents;
export const incidentIds = Object.keys(incidents) as Incident[];
export class Events {
  day = 0;
  kind: Incident | null = null;
  spots: Point[] = [];
  next = 0;
  end = 0;
  start(g: Game, kind: Incident) {
    this.day = g.day;
    this.kind = kind;
    this.spots = [];
    this.end = g.time + (kind === "storm" ? 5 : kind === "fire" ? 4 : 20);
    this.next = g.time + 0.65;
    if (kind !== "storm") {
      const world = g.surface.world,
        p = g.returnPoint ?? g.player;
      const cx = Math.floor(p.x / Config.tileSize),
        cy = Math.floor(p.y / Config.tileSize);
      let best = Infinity,
        spot: Point | undefined;
      const rng = mulberry(this.day ^ world.seed);
      world.tiles.forEach((row, y) =>
        row.forEach((t, x) => {
          if (!t.active || t.type !== (kind === "fire" ? Tile.TREE : Tile.WATER)) return;
          const score = Math.hypot(x - cx, y - cy) + rng() * 4;
          if (score < best) {
            spot = { x, y };
            best = score;
          }
        }),
      );
      if (spot) this.spots.push(spot);
      else this.kind = null;
    }
    if (this.kind)
      g.say(
        incidents[kind] +
          (kind === "storm" ? " · Trú dưới mái để tránh gió!" : " · Tìm dấu cam trên bản đồ!"),
        "#ffcc83",
      );
  }
  update(g: Game, seconds: number) {
    if (g.hour >= 13 && g.hour < 19 && g.day !== this.day) {
      const rng = mulberry(g.surface.world.seed ^ Math.imul(g.day, 0x17239));
      this.start(g, incidentIds[Math.floor(rng() * incidentIds.length)]);
    }
    const world = g.surface.world;
    if (!this.kind) return;
    if (g.time >= this.end) {
      this.kind = null;
      this.spots = [];
      return;
    }
    if (this.kind === "storm") {
      if (!g.world.cave && !world.sheltered(g.player)) {
        world.move(g.player, seconds * 26, seconds * 6, Config.playerHalfSize, g.player.sailing);
        g.player.energy -= seconds * 0.85;
      }
      return;
    }
    if (this.kind === "fire" && !g.world.cave && this.spots.some((p) => nearby(g, p, 36)))
      g.player.hp -= seconds * 6 * g.rules.damage;
    if (g.time < this.next) return;
    this.next = g.time + 0.65;
    const spot = this.spots[0];
    if (!spot) return;
    if (this.kind === "crate") {
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        if (world.tiles[spot.y + dy]?.[spot.x + dx]?.type === Tile.WATER) {
          spot.x += dx;
          spot.y += dy;
          break;
        }
      }
    }
    if (this.kind === "fire") {
      const last = this.spots[this.spots.length - 1];
      for (let r = 1; r <= 4; r++)
        for (let y = last.y - r; y <= last.y + r; y++)
          for (let x = last.x - r; x <= last.x + r; x++) {
            const t = world.tiles[y]?.[x];
            if (
              t?.active &&
              t.type === Tile.TREE &&
              !this.spots.some((s) => s.x === x && s.y === y)
            ) {
              this.spots.push({ x, y });
              if (this.spots.length > 3) {
                const first = this.spots.shift()!;
                world.deplete(world.tiles[first.y][first.x], 90);
              }
              return;
            }
          }
    }
  }
  target(g: Game): Action | null {
    if (g.world.cave || !this.kind) return null;
    const spot = this.spots.find((s) => nearby(g, s, 52));
    if (!spot) return null;
    const kind = this.kind;
    return {
      ...spot,
      label: kind === "fire" ? "Dập lửa · −5 nước" : "Trục vớt · " + incidents[kind],
      run: () => {
        if (kind === "fire") {
          if (g.player.thirst < 5) return g.say("Cần 5 điểm nước để dập lửa.");
          g.player.thirst -= 5;
          g.say("Đã dập lửa trên cây.");
        } else {
          const wreck = kind === "wreck";
          if (
            !g.player.inventory.exchange(
              {},
              wreck ? { pearl: 1, iron: 2, rope: 1 } : { bandage: 1, wood: 4, food: 2 },
            )
          )
            return g.say("Cần thêm chỗ trong túi.");
          g.say(wreck ? "+1 ngọc · +2 sắt · +1 dây" : "+1 băng · +4 gỗ · +2 quả");
        }
        g.skills.gain(g, 10);
        this.spots.splice(this.spots.indexOf(spot), 1);
        if (!this.spots.length) this.kind = null;
      },
    };
  }
}
