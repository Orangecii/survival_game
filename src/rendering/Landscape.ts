import { Config } from "../config/game.config";
import { mix } from "../utils/math";
import { mulberry } from "../utils/random";
import { Tile } from "../world/Tile";
import type { World } from "../world/World";
import { context2D } from "./canvas";

// Một điểm ảnh nền ứng với 4 × 4 px trong game. Cả đảo chỉ cần một lớp 1024 × 1024.
export function createLandscape(world: World) {
  const { columns, rows } = Config;
  const samples = 8;
  const canvas = document.createElement("canvas");
  canvas.width = columns * samples;
  canvas.height = rows * samples;
  const ctx = context2D(canvas);
  const image = ctx.createImageData(canvas.width, canvas.height);
  const random = mulberry(world.seed ^ 0x345fa2);

  // Mức 0 nằm trên mép va chạm giữa đất và nước. Nội suy giúp bo góc bờ.
  const height = world.tiles.map((row) =>
    row.map((tile) => {
      if (tile.type === Tile.WATER) return tile.edge ? -1 : -3;
      return tile.type === Tile.SAND ? 1 : 3;
    }),
  );

  const water = [
    [28, 118, 166],
    [34, 151, 184],
    [49, 180, 194],
    [88, 205, 202],
    [169, 237, 219],
  ];
  const sand = [
    [255, 244, 193],
    [239, 211, 144],
    [225, 194, 119],
  ];
  const grass = [
    [159, 198, 94],
    [139, 188, 89],
    [118, 178, 87],
    [100, 165, 83],
    [85, 154, 84],
    [72, 142, 80],
  ];

  let i = 0;
  for (let py = 0; py < canvas.height; py++) {
    const v = Math.max(0, (py + 0.5) / samples - 0.5);
    const y = Math.floor(v);
    const below = Math.min(rows - 1, y + 1);
    for (let px = 0; px < canvas.width; px++) {
      const u = Math.max(0, (px + 0.5) / samples - 0.5);
      const x = Math.floor(u);
      const right = Math.min(columns - 1, x + 1);
      const top = mix(height[y][x], height[y][right], u - x);
      const bottom = mix(height[below][x], height[below][right], u - x);
      const level = mix(top, bottom, v - y) + (random() - 0.5) * 0.18;

      let color;
      if (level < 0) {
        color = water[Math.max(0, 4 + Math.floor(level * 1.5))];
      } else if (level < 1.9) {
        color = sand[level < 0.22 ? 0 : level < 1.6 ? 1 : 2];
      } else {
        const north = mix(world.tiles[y][x].shade, world.tiles[y][right].shade, u - x);
        const south = mix(world.tiles[below][x].shade, world.tiles[below][right].shade, u - x);
        const shade = mix(north, south, v - y);
        color = grass[Math.floor(shade * grass.length)];
      }
      const grain = (random() - 0.5) * 7;
      image.data[i++] = color[0] + grain;
      image.data[i++] = color[1] + grain;
      image.data[i++] = color[2] + grain;
      image.data[i++] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  // Chi tiết nhỏ được tạo một lần, ổn định khi camera di chuyển.
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const tile = world.tiles[y][x];
      if (tile.type === Tile.WATER) continue;
      const px = x * samples + 1 + Math.floor(random() * 5);
      const py = y * samples + 1 + Math.floor(random() * 5);
      if (tile.type === Tile.SAND) {
        ctx.fillStyle = "#af733847";
        ctx.fillRect(px, py, 1, 1);
        ctx.fillRect(px + 2, py + 1, 1, 1);
      } else if (random() < 0.6) {
        ctx.fillStyle = "#245c3944";
        ctx.fillRect(px, py, 1, 1);
        ctx.fillRect(px + 1, py + 1, 1, 1);
        ctx.fillStyle = random() < 0.09 ? "#fff3a5" : "#d0ea803f";
        ctx.fillRect(px + 1, py, 1, 1);
        ctx.fillRect(px + 2, py - 1, 1, 1);
      }
    }
  }
  return canvas;
}
