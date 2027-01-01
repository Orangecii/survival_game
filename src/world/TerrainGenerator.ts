import { WorldConfig as Config } from "../config/world.config";
import { biomeAt } from "../features/environment/Environment";
import { mix } from "../utils/math";
import { mulberry } from "../utils/random";
import { Tile, type TileState, type TileType } from "./Tile";

// Nội suy các giá trị ngẫu nhiên trên lưới thưa để tạo những vùng liền nhau.
function noiseField(random: () => number, scale: number) {
  const width = Math.ceil(Config.columns / scale) + 1;
  const height = Math.ceil(Config.rows / scale) + 1;
  const values = Array.from({ length: width * height }, random);
  const smooth = (t: number) => t * t * (3 - 2 * t);

  return (x: number, y: number) => {
    const u = x / scale;
    const v = y / scale;
    const i = Math.floor(v) * width + Math.floor(u);
    const tx = smooth(u % 1);
    const top = mix(values[i], values[i + 1], tx);
    const bottom = mix(values[i + width], values[i + width + 1], tx);
    return mix(top, bottom, smooth(v % 1));
  };
}

function islandMask(random: () => number) {
  const { columns, rows, spawn } = Config;
  const coast = noiseField(random, 20);
  const detail = noiseField(random, 6);
  const land = new Uint8Array(columns * rows);

  for (let y = 2; y < rows - 2; y++) {
    for (let x = 2; x < columns - 2; x++) {
      const distance = Math.hypot((x - spawn.x) / columns, (y - spawn.y) / rows);
      const radius = 0.43 + (coast(x, y) - 0.5) * 0.19 + (detail(x, y) - 0.5) * 0.07;
      if (distance < radius) land[y * columns + x] = 1;
    }
  }

  function lake(cx: number, cy: number, rx: number, ry: number) {
    for (let y = Math.floor(cy - ry * 1.3); y <= cy + ry * 1.3; y++) {
      for (let x = Math.floor(cx - rx * 1.3); x <= cx + rx * 1.3; x++) {
        if (x < 0 || y < 0 || x >= columns || y >= rows) continue;
        const distance = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (distance < 0.84 + detail(x, y) * 0.36) land[y * columns + x] = 0;
      }
    }
  }

  // Hồ phía tây trại luôn có nước trên đường đi ngang từ điểm xuất phát.
  lake(spawn.x - 7, spawn.y + random() * 4 - 2, 2.8 + random(), 2.6 + random());
  for (let n = 0; n < 14; n++) {
    const angle = ((n + random()) * Math.PI * 2) / 14;
    const r = 0.16 + random() * 0.26;
    const x = spawn.x + Math.cos(angle) * r * columns;
    const y = spawn.y + Math.sin(angle) * r * rows;
    lake(x, y, 3 + random() * 6, 2 + random() * 5);
  }

  // Chỉ giữ phần đất có thể đi tới từ trại bằng bốn hướng.
  const start = spawn.y * columns + spawn.x;
  const queue = [start];
  land[start] = 2;
  const steps = [1, -1, columns, -columns];
  for (let i = 0; i < queue.length; i++) {
    for (const step of steps) {
      const next = queue[i] + step;
      if (land[next] !== 1) continue;
      land[next] = 2;
      queue.push(next);
    }
  }
  return (x: number, y: number) =>
    x >= 0 && x < columns && y >= 0 && y < rows && land[y * columns + x] === 2;
}

export function generateIsland(seed: number) {
  const { columns, rows, fire, spawn } = Config;
  const random = mulberry(seed);
  const isLand = islandMask(random);
  const forest = noiseField(random, 12);
  const patches = noiseField(random, 4);
  const tiles: TileState[][] = Array.from({ length: rows }, (_, y) =>
    Array.from({ length: columns }, (_, x) => {
      const land = isLand(x, y);
      const edge =
        isLand(x - 1, y) !== land ||
        isLand(x + 1, y) !== land ||
        isLand(x, y - 1) !== land ||
        isLand(x, y + 1) !== land;
      const type = !land ? Tile.WATER : edge ? Tile.SAND : Tile.GRASS;
      const shade = forest(x, y) * 0.68 + patches(x, y) * 0.32;
      return { type, shade, edge, active: true, regrowTime: 0, hits: 0, shake: 0 };
    }),
  );
  tiles[fire.y][fire.x].type = Tile.FIRE;

  // Chừa đường tới lửa, hồ và hai tài nguyên ở hai phía của khoảng trống.
  tiles[spawn.y + 2][spawn.x + 4].type = Tile.ROCK;
  const side = random() < 0.5 ? 1 : -1;
  tiles[spawn.y + side * 4][spawn.x + Math.floor(random() * 4) - 1].type = Tile.TREE;
  tiles[spawn.y - side * 4][spawn.x + Math.floor(random() * 4) - 1].type = Tile.BUSH;

  // Nếu vòng 8 ô xung quanh có nhiều đoạn trống tách rời, giữ lối đi qua ô giữa.
  const ring = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
  ];
  const open = (type: TileType) => type === Tile.GRASS || type === Tile.SAND;
  function dividesPath(x: number, y: number) {
    let changes = 0;
    let previous = tiles[y][x - 1].type;
    for (const [dx, dy] of ring) {
      const next = tiles[y + dy][x + dx].type;
      if (open(previous) !== open(next)) changes++;
      previous = next;
    }
    return changes > 2;
  }

  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < columns - 1; x++) {
      const tile = tiles[y][x];
      if (tile.type !== Tile.GRASS) continue;
      if (Math.abs(y - spawn.y) <= 3 && x >= spawn.x - 7 && x <= fire.x + 1) continue;
      const zone = biomeAt(x, y);
      const treeChance =
        zone === "dry" ? 0.045 : 0.035 + tile.shade ** 2 * 0.55 + (zone === "pine" ? 0.09 : 0);
      const bushes = zone === "grove" ? 0.14 : 0.04;
      const rocks = zone === "dry" ? 0.13 : 0.035;
      const roll = random();
      if (roll >= treeChance + bushes + rocks || dividesPath(x, y)) continue;
      if (roll < treeChance) tile.type = Tile.TREE;
      else if (roll < treeChance + bushes) tile.type = Tile.BUSH;
      else tile.type = Tile.ROCK;
    }
  }
  // Thay một vật cản có thể tiếp cận ở phía đông bằng cửa hang.
  let best = Infinity,
    door: TileState | undefined;
  for (let y = 2; y < rows - 2; y++)
    for (let x = fire.x + 3; x < columns - 2; x++) {
      const tile = tiles[y][x];
      if (tile.type !== Tile.TREE && tile.type !== Tile.BUSH && tile.type !== Tile.ROCK) continue;
      const d = Math.hypot(x - spawn.x - 12, y - spawn.y);
      if (d >= best || !ring.some(([dx, dy]) => (!dx || !dy) && open(tiles[y + dy][x + dx].type)))
        continue;
      best = d;
      door = tile;
    }
  if (!door) throw new Error("Không tạo được lối vào hang.");
  door.type = Tile.PORTAL;
  return tiles;
}
