import { Config } from "../../config/game.config";
import type { Point } from "../../utils/math";
import type { World } from "../../world/World";
import type { Player } from "./Player";

export interface Movement extends Point {
  sprint: boolean;
}

export function movePlayer(
  player: Player,
  world: World,
  { x, y, sprint }: Movement,
  seconds: number,
) {
  player.moving = x !== 0 || y !== 0;
  if (!player.moving) return false;

  const length = Math.hypot(x, y);
  player.dir = { x: x / length, y: y / length };
  const running = sprint && player.energy > Config.sprintThreshold;
  const pace = running ? Config.sprintMultiplier : 1;
  const speed =
    Config.walkSpeed *
    (player.sailing && world.onWater(player) ? 1.8 : 1) *
    pace *
    (player.energy <= 0 ? Config.exhaustedMultiplier : 1);
  world.move(
    player,
    player.dir.x * speed * seconds,
    player.dir.y * speed * seconds,
    Config.playerHalfSize,
    player.sailing,
  );
  player.walk += seconds * pace;
  return running;
}
