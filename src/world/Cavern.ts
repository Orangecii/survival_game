import { WorldConfig as Config } from "../config/world.config";
import { mulberry } from "../utils/random";
import { Tile, type TileState } from "./Tile";

export const exitCell = { x: Config.spawn.x - 13, y: Config.spawn.y };
export function generateCavern(seed: number) {
  const random = mulberry(seed ^ 0xe770);
  const { columns, rows, spawn } = Config;
  const middle = Math.floor(random() * 7) - 3;
  const tiles: TileState[][] = Array.from({ length: rows }, (_, y) =>
    Array.from({ length: columns }, (_, x) => {
      const dx = x - spawn.x,
        dy = y - spawn.y;
      const shade = random();
      const room = Math.min(
        Math.hypot(dx + 10, dy) - 5,
        Math.hypot(dx, dy - middle) - 5.5,
        Math.hypot(dx - 11, dy) - 6,
      );
      const open = room < shade * 1.5 || (dx >= -13 && dx <= 11 && Math.abs(dy) <= 1);
      return {
        type: open ? Tile.GRASS : Tile.CLIFF,
        active: true,
        edge: false,
        shade,
        hits: 0,
        regrowTime: 0,
        shake: 0,
      };
    }),
  );
  tiles[exitCell.y][exitCell.x].type = Tile.PORTAL;
  // Chừa lối đi giữa ba buồng hang.
  for (const [dx, dy] of [
    [-10, -2],
    [-9, 2],
    [-7, -2],
    [0, middle + 3],
    [1, middle - 3],
    [9, 3],
    [12, -3],
    [14, 2],
  ]) {
    const y = spawn.y + (Math.abs(dy) < 2 ? (dy < 0 ? -2 : 2) : dy);
    const x = spawn.x + dx;
    tiles[y][x].type = dx >= 9 || dx === 0 ? Tile.CRYSTAL : Tile.IRON;
  }
  return tiles;
}
