import { biomeAt } from "../features/environment/Environment";
import { Config } from "../config/game.config";
import { tileCenter, type TileState } from "../world/Tile";
import { ellipse } from "./canvas";

export function createWorldSprites(ctx: CanvasRenderingContext2D) {
  function drawPine(cx: number, base: number) {
    for (let tier = 0; tier < 3; tier++) {
      const y = base - 10 - tier * 10;
      const radius = 16 - tier * 3;
      ctx.fillStyle = ["#17584b", "#20745a", "#329364"][tier];
      ctx.beginPath();
      ctx.moveTo(cx, y - 21);
      ctx.lineTo(cx + radius, y);
      ctx.quadraticCurveTo(cx, y + 5, cx - radius, y);
      ctx.fill();
      ctx.fillStyle = "#95d37755";
      ctx.beginPath();
      ctx.moveTo(cx, y - 21);
      ctx.lineTo(cx - radius, y);
      ctx.lineTo(cx - 3, y - 4);
      ctx.fill();
    }
  }

  function drawTree(x: number, y: number, tile: TileState) {
    const cx = tileCenter(x) + (tile.shake > 0 ? Math.sin(tile.shake * 70) * 2 : 0),
      by = y * Config.tileSize + 29;
    ellipse(ctx, cx + 2, by, 15, 5, "#142d2c44");
    if (!tile.active) {
      ctx.fillStyle = "#7a5230";
      ctx.fillRect(cx - 5, by - 8, 10, 8);
      ellipse(ctx, cx, by - 8, 5, 2.5, "#a47848");
      return;
    }
    ctx.fillStyle = "#6b4426";
    ctx.fillRect(cx - 4, by - 16, 8, 16);
    ctx.fillStyle = "#a47141";
    ctx.fillRect(cx - 3, by - 14, 2, 13);
    if (tile.shade > 0.59 || biomeAt(x, y) === "pine") {
      drawPine(cx, by);
      return;
    }
    const light = tile.shade < 0.42;
    ellipse(ctx, cx, by - 23, 17, 14, "#216141");
    ellipse(ctx, cx - 6, by - 26, 12, 11, light ? "#559643" : "#31884a");
    ellipse(ctx, cx + 7, by - 25, 11, 10, light ? "#498739" : "#2a7941");
    ellipse(ctx, cx, by - 33, 12, 10, light ? "#74ac48" : "#409953");
    ellipse(ctx, cx - 5, by - 36, 5, 3, "#bbe97955");
  }
  function drawBush(x: number, y: number, tile: TileState) {
    const cx = tileCenter(x),
      cy = y * Config.tileSize + 19;
    ellipse(ctx, cx, cy + 9, 12, 4, "#0003");
    ellipse(ctx, cx, cy, 13, 10, "#2f8a3e");
    ellipse(ctx, cx - 5, cy - 3, 8, 6, "#3da650");
    if (tile.active) {
      ctx.fillStyle = "#e0405a";
      for (const [dx, dy] of [
        [-6, 0],
        [3, -4],
        [6, 3],
        [-1, 4],
      ]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 2.6, 0, 7);
        ctx.fill();
      }
    }
  }
  function drawRock(x: number, y: number, tile: TileState) {
    const cx = tileCenter(x),
      cy = y * Config.tileSize + 20;
    ellipse(ctx, cx, cy + 8, 13, 4, "#0003");
    if (!tile.active) {
      ellipse(ctx, cx - 5, cy + 6, 4, 3, "#666d78");
      ellipse(ctx, cx + 3, cy + 5, 5, 4, "#8993a0");
      return;
    }
    ellipse(ctx, cx, cy, 13, 10, "#7b8089");
    ellipse(ctx, cx - 3, cy - 3, 8, 5, "#9aa0aa");
  }
  function drawFire(x: number, y: number, lit: boolean, clock: number) {
    const cx = tileCenter(x),
      cy = y * Config.tileSize + 20;
    ellipse(ctx, cx, cy + 8, 13, 4, "#0003");
    ctx.save();
    ctx.translate(cx, cy + 4);
    ctx.fillStyle = "#5a3a1e";
    ctx.rotate(0.5);
    ctx.fillRect(-12, -2, 24, 5);
    ctx.rotate(-1);
    ctx.fillRect(-12, -2, 24, 5);
    ctx.restore();
    if (lit) {
      const offset = Math.sin(clock * 14) * 2,
        offset2 = Math.sin(clock * 9 + 1) * 2;
      ctx.fillStyle = "#ff7a1a";
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy + 2);
      ctx.quadraticCurveTo(cx - 6 + offset2, cy - 14, cx + offset, cy - 22 + offset);
      ctx.quadraticCurveTo(cx + 7, cy - 10, cx + 9, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + 2);
      ctx.quadraticCurveTo(cx - 2, cy - 8, cx + offset2 * 0.5, cy - 13);
      ctx.quadraticCurveTo(cx + 4, cy - 6, cx + 4, cy + 2);
      ctx.closePath();
      ctx.fill();
    } else {
      ellipse(ctx, cx, cy + 2, 8, 3, "#333");
    }
  }

  return { drawTree, drawBush, drawRock, drawFire };
}
