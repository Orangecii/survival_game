import { WorldConfig as Config } from "../config/world.config";
import { tileCenter } from "./Tile";
import type { World } from "./World";
import type { Point } from "../utils/math";

interface PathNode extends Point {
  cost: number;
  rank: number;
  parent: PathNode | null;
}

// A* theo bốn hướng. Giới hạn số ô xét mỗi lần nếu bị hồ hoặc lửa chặn.
export function findPath(world: World, from: Point, to: Point, avoidFire = false, siege = false) {
  const cell = (p: number) => Math.floor(p / Config.tileSize);
  const tx = cell(to.x),
    ty = cell(to.y);
  const key = (x: number, y: number) => y * Config.columns + x;
  const start: PathNode = { x: cell(from.x), y: cell(from.y), cost: 0, rank: 0, parent: null };
  const open = [start];
  const costs = new Map([[key(start.x, start.y), 0]]);
  const steps = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  for (let n = 0; open.length && n < 500; n++) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].rank < open[best].rank) best = i;
    }
    const current = open.splice(best, 1)[0];
    if (current.x === tx && current.y === ty) {
      const path = [];
      for (let node: PathNode | null = current; node; node = node.parent) {
        path.push({ x: tileCenter(node.x), y: tileCenter(node.y) });
      }
      return path.reverse();
    }
    for (const [dx, dy] of steps) {
      const x = current.x + dx,
        y = current.y + dy;
      const s = siege ? world.structureAt(x, y) : undefined;
      const breach =
        s && (s.kind === "wall" || s.kind === "tower" || (s.kind === "gate" && !s.open));
      const cost = current.cost + (breach ? 6 : 1);
      if ((!breach && world.isSolid(x, y)) || cost >= (costs.get(key(x, y)) ?? Infinity)) continue;
      if (
        avoidFire &&
        world.distanceToFire({ x: tileCenter(x), y: tileCenter(y) }) < Config.safeRadius
      )
        continue;
      costs.set(key(x, y), cost);
      const rank = cost + Math.abs(tx - x) + Math.abs(ty - y);
      open.push({ x, y, cost, rank, parent: current });
    }
  }
  return [];
}
