import { WorldConfig as Config } from "../../config/world.config";
import type { World } from "../../world/World";
import type { Point } from "../../utils/math";
import { findPath } from "../../world/Pathfinding";
import type { Animal } from "./Animal";

export function approach(
  world: World,
  animal: Animal,
  goal: Point,
  speed: number,
  dt: number,
  avoidFire = false,
) {
  // Đi thẳng trên đất trống. Chỉ tìm lại đường vòng khi cần.
  let target = goal;
  const straight = (point: Point) => world.clearPath(animal, point, animal.half, avoidFire);
  const direct = straight(goal);
  if (!direct) {
    if (animal.repath <= 0) {
      animal.path = findPath(world, animal, goal, avoidFire, animal.kind === "raider");
      animal.repath = 0.45;
    }
    const path = animal.path;
    while (path.length > 1 && straight(path[1])) path.shift();
    while (path.length && Math.hypot(path[0].x - animal.x, path[0].y - animal.y) < 2) path.shift();
    if (path.length) target = path[0];
    else return;
  } else {
    animal.repath = 0;
    animal.path = [];
  }
  const dx = target.x - animal.x,
    dy = target.y - animal.y;
  const length = Math.hypot(dx, dy);
  if (!length) return;
  const ratio = Math.min(1, (speed * dt) / length);
  const next = { x: animal.x + dx * ratio, y: animal.y + dy * ratio };
  if (avoidFire && world.distanceToFire(next) < Config.safeRadius) return;
  if (Math.abs(dx) > 1) animal.face = dx > 0 ? 1 : -1;
  world.move(animal, dx * ratio, dy * ratio, animal.half);
}
