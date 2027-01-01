import { Tile, type TileState } from "./Tile";
import type { Point } from "../utils/math";

export const islands = [
  {
    x: 9,
    y: 9,
    name: "Bến Ngọc",
    resident: "Mai",
    journal: "Mai ghi lại ánh xanh dưới sóng. Hãy đưa bè đến những dấu lấp lánh ngoài khơi.",
  },
  {
    x: 118,
    y: 9,
    name: "Đảo Sương",
    resident: "An",
    journal:
      "An thấy ba đường khắc trên cửa phía đông hang. Chúng khớp với các mảnh bản đồ trong phế tích.",
  },
  {
    x: 118,
    y: 118,
    name: "Đảo Than",
    resident: "Lâm",
    journal: "Lâm cất bản vẽ la bàn sau cửa đá. Đưa nó đến lửa trại ban đầu để dẫn mọi người về.",
  },
];
export const treasures = [
  { x: 16, y: 8 },
  { x: 110, y: 9 },
  { x: 118, y: 110 },
  { x: 9, y: 115 },
];
export const vault = { x: 79, y: 64 };
export function resident(p: Point) {
  return { x: p.x - 2, y: p.y + 1 };
}
export function landmark(x: number, y: number) {
  return islands.some((i) => (i.x === x && i.y === y) || (i.x - 2 === x && i.y + 1 === y));
}
// Chỉ dùng vùng nước ở góc bản đồ, không thay đổi chuỗi số ngẫu nhiên của đảo chính.
export function addIslands(tiles: TileState[][]) {
  for (const i of islands) {
    for (let y = i.y - 5; y <= i.y + 5; y++)
      for (let x = i.x - 5; x <= i.x + 5; x++) {
        const cell = tiles[y][x];
        const d = Math.hypot(x - i.x, y - i.y);
        if (d < 4.15 + cell.shade * 1.4 && cell.type === Tile.WATER) {
          cell.type = Tile.ISLE;
          cell.edge = d > 3.4;
        }
      }
    const resources = [
      [-2, -2, Tile.TREE],
      [0, -3, Tile.TREE],
      [2, -2, Tile.ROCK],
      [3, 1, Tile.TREE],
      [-1, 3, Tile.BUSH],
      [-3, -1, Tile.BUSH],
      [1, 2, Tile.ROCK],
    ] as const;
    for (const [dx, dy, type] of resources) {
      const cell = tiles[i.y + dy][i.x + dx];
      if (cell.type === Tile.ISLE) cell.type = type;
    }
  }
}
