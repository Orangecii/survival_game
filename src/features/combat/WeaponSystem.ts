import type { Game } from "../../core/Game";
import { Weapons, type WeaponId } from "../../data/weapons";
import type { Point } from "../../utils/math";
import type { Player } from "../player/Player";
import type { Animal } from "../enemies/Animal";

function isWeapon(id: string): id is WeaponId {
  return Object.hasOwn(Weapons, id);
}

export function equippedWeapon(player: Player): WeaponId {
  const id = player.inventory.held?.id;
  return id && isWeapon(id) ? id : "fist";
}

export function nearestTarget({ player, world, enemies }: Game, reach: number) {
  let distance = reach;
  let target: Animal | undefined;
  for (const a of enemies.animals) {
    const d = Math.hypot(a.x - player.x, a.y - player.y);
    if (a.hp > 0 && d <= distance && world.clearPath(player, a)) {
      target = a;
      distance = d;
    }
  }
  return target;
}

export function meleeTarget({ player, world, enemies }: Game, dir: Point, reach: number) {
  let hit = null;
  let best = reach;
  for (const a of enemies.animals) {
    const dx = a.x - player.x,
      dy = a.y - player.y;
    const d = Math.hypot(dx, dy);
    if (a.hp <= 0 || d > best || dx * dir.x + dy * dir.y < d * 0.45 || !world.clearPath(player, a))
      continue;
    best = d;
    hit = a;
  }
  return hit;
}
