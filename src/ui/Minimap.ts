import type { Game } from "../core/Game";
import { islands, treasures, vault } from "../world/Islands";
import { Config } from "../config/game.config";
import { context2D } from "../rendering/canvas";
import type { Camera } from "../rendering/Camera";
import type { Point } from "../utils/math";
import { Tile } from "../world/Tile";
import type { World } from "../world/World";

export function createMinimap(
  world: World,
  landscape: HTMLCanvasElement,
  camera: Camera,
  player: Point,
  game: Game,
) {
  const { columns, rows, tileSize, viewWidth, viewHeight } = Config;
  const size = 128;
  const scale = size / (columns * tileSize);
  const height = rows * tileSize * scale;
  const map = document.createElement("canvas");
  map.width = size;
  map.height = height;
  const terrain = context2D(map);
  terrain.imageSmoothingQuality = "high";
  terrain.drawImage(landscape, 0, 0, size, height);
  terrain.fillStyle = "#183e2866";
  const minerals: Point[] = [];
  world.tiles.forEach((row, y) =>
    row.forEach((tile, x) => {
      if (tile.type === Tile.IRON || tile.type === Tile.CRYSTAL) minerals.push({ x, y });
      if (tile.type === Tile.TREE)
        terrain.fillRect(x * tileSize * scale, y * tileSize * scale, 1, 1);
    }),
  );

  function drawMinimap(ctx: CanvasRenderingContext2D, left = viewWidth - size - 18, top = 18) {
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
    if (world.cave) {
      ctx.translate(size / 2, height / 2);
      ctx.scale(3, 3);
      ctx.translate(-size / 2, -height / 2);
      ctx.lineWidth = 0.4;
    }
    ctx.drawImage(map, 0, 0);
    for (const { x, y } of minerals) {
      if (!world.tiles[y][x].active) continue;
      ctx.fillStyle = world.tiles[y][x].type === Tile.IRON ? "#ffc270" : "#57f5e2";
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    for (const structure of world.structures.values()) {
      const important = structure.kind !== "wall" && structure.kind !== "gate";
      const width = important ? 3 : 1;
      ctx.fillStyle =
        structure.kind === "fire"
          ? structure.fire.fuel > 0
            ? "#ff9440"
            : "#91552d"
          : important
            ? "#ffda7f"
            : "#583923";
      ctx.fillRect(
        (structure.x + 0.5) * tileSize * scale - width / 2,
        (structure.y + 0.5) * tileSize * scale - width / 2,
        width,
        width,
      );
    }
    const dot = (p: Point, color: string, r = 2) => {
      ctx.fillStyle = "#18263d";
      ctx.fillRect(p.x - r - 1, p.y - r - 1, 2 * r + 2, 2 * r + 2);
      ctx.fillStyle = color;
      ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
    };
    if (world.cave) dot(vault, game.voyage.opened ? "#98ffcd" : "#e4a4ff", 1);
    else {
      islands.forEach((p, id) =>
        dot(p, game.voyage.fragments.includes(id) ? "#98ffcd" : "#e4a4ff"),
      );
      treasures.forEach((p, id) => {
        if (!game.voyage.found.includes(id)) dot(p, "#fff7db", 1.5);
      });
      for (const p of game.voyage.nets) dot(p, "#8bfff7", 1);
      for (const p of game.events.spots) dot(p, "#ff7132");
    }
    ctx.strokeStyle = "#ffffffba";
    ctx.strokeRect(camera.x * scale, camera.y * scale, viewWidth * scale, viewHeight * scale);

    // Luôn đánh dấu vị trí trại, kể cả khi lửa đã tắt.
    ctx.save();
    if (world.cave) {
      ctx.translate(world.portal.x + 0.5, world.portal.y + 0.5);
      ctx.scale(0.5, 0.5);
    } else {
      ctx.save();
      ctx.translate(world.portal.x + 0.5, world.portal.y + 0.5);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#57f5e2";
      ctx.strokeStyle = "#0a434b";
      ctx.fillRect(-3, -3, 6, 6);
      ctx.strokeRect(-3, -3, 6, 6);
      ctx.restore();
      ctx.translate(world.fireX * scale, world.fireY * scale);
    }
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#ff9b30";
    ctx.strokeStyle = "#633323";
    ctx.fillRect(-3.5, -3.5, 7, 7);
    ctx.strokeRect(-3.5, -3.5, 7, 7);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(player.x * scale, player.y * scale, world.cave ? 1 : 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.lineWidth = world.cave ? 0.36 : 1.5;
    ctx.strokeStyle = "#112338";
    ctx.stroke();
    ctx.restore();
  }

  function drawGuideMap(surface: HTMLCanvasElement) {
    // Dùng lại nền của bản đồ nhỏ, chừa khoảng trống cho đường viền ở cả bốn phía.
    const padding = 5;
    const zoom = 2;
    surface.width = (size + padding * 2) * zoom;
    surface.height = (height + padding * 2) * zoom;
    const ctx = context2D(surface);
    ctx.scale(zoom, zoom);
    drawMinimap(ctx, padding, padding);
  }

  return { drawMinimap, drawGuideMap };
}
