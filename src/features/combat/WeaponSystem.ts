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
    if (a.hp > 0 && d <= distance && world.clearPath(player, a, 1, false, player.sailing)) {
      target = a;
      distance = d;
    }
  }
  return target;
}

function targetsInArc(game: Game, dir: Point, reach: number) {
  return game.enemies.animals.filter((a) => {
    const dx = a.x - game.player.x,
      dy = a.y - game.player.y,
      d = Math.hypot(dx, dy);
    return (
      a.hp > 0 &&
      d <= reach &&
      dx * dir.x + dy * dir.y >= d * 0.45 &&
      game.world.clearPath(game.player, a, 1, false, game.player.sailing)
    );
  });
}

export function meleeTargets(game: Game, dir: Point, reach: number, cleave: boolean) {
  const hits = targetsInArc(game, dir, reach);
  if (cleave || hits.length < 2) return hits;
  const distance = (a: Animal) => Math.hypot(a.x - game.player.x, a.y - game.player.y);
  return [hits.reduce((best, next) => (distance(next) <= distance(best) ? next : best))];
}
