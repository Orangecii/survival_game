import { Config } from "../config/game.config";
import { context2D } from "../rendering/canvas";
import type { Camera } from "../rendering/Camera";
import type { Point } from "../utils/math";
import { Tile } from "../world/Tile";
import type { World } from "../world/World";

export function createMinimap(
  ctx: CanvasRenderingContext2D,
  world: World,
  landscape: HTMLCanvasElement,
) {
  const { columns, rows, tileSize, viewWidth, viewHeight } = Config;
  const size = 128;
  const scale = size / (columns * tileSize);
  const height = rows * tileSize * scale;
  const left = viewWidth - size - 18;
  const top = 18;
  const map = document.createElement("canvas");
  map.width = size;
  map.height = height;
  const terrain = context2D(map);
  terrain.imageSmoothingQuality = "high";
  terrain.drawImage(landscape, 0, 0, size, height);
  terrain.fillStyle = "#183e2866";
  world.tiles.forEach((row, y) =>
    row.forEach((tile, x) => {
      if (tile.type === Tile.TREE)
        terrain.fillRect(x * tileSize * scale, y * tileSize * scale, 1, 1);
    }),
  );

  return function drawMinimap(camera: Camera, player: Point) {
    ctx.save();
    ctx.translate(left, top);
    ctx.beginPath();
    ctx.roundRect(-4, -4, size + 8, height + 8, 12);
    ctx.fillStyle = "#112532e6";
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#ffffff77";
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(0, 0, size, height, 9);
    ctx.clip();
    ctx.drawImage(map, 0, 0);
    ctx.strokeStyle = "#ffffffba";
    ctx.strokeRect(camera.x * scale, camera.y * scale, viewWidth * scale, viewHeight * scale);

    // Luôn đánh dấu vị trí trại, kể cả khi lửa đã tắt.
    ctx.save();
    ctx.translate(world.fireX * scale, world.fireY * scale);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ff9b30";
    ctx.strokeStyle = "#633323";
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.strokeRect(-3.5, -3.5, 7, 7);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(player.x * scale, player.y * scale, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#112338";
    ctx.stroke();
    ctx.restore();
  };
}
