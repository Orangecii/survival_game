import { ellipse } from "../../../rendering/canvas";
import type { Player } from "../Player";

export function drawPlayer(ctx: CanvasRenderingContext2D, player: Player) {
  const x = player.x,
    y = player.y,
    stride = player.moving ? Math.sin(player.walk * 11) * 3 : 0,
    dir = player.dir;
  ellipse(ctx, x, y + 11, 10, 4, "#0004");
  ctx.fillStyle = "#3b3f58";
  ctx.fillRect(x - 5, y + 3 + stride, 4, 8);
  ctx.fillRect(x + 1, y + 3 - stride, 4, 8);
  ctx.fillStyle = "#f2c9a0";
  ctx.fillRect(x - 10, y - 6 - stride * 0.5, 3, 9);
  ctx.fillRect(x + 7, y - 6 + stride * 0.5, 3, 9);
  const held = player.inventory.held?.id;
  if (held === "axe" || held === "pick" || held === "torch") {
    ctx.save();
    ctx.translate(x + 9, y + stride * 0.5);
    ctx.rotate(0.28);
    ctx.fillStyle = "#784828";
    ctx.fillRect(-1, -13, 3, 17);
    if (held === "torch") {
      ellipse(ctx, 0, -15, 4, 6, "#ff7919");
      ellipse(ctx, 0, -14, 2, 4, "#ffe378");
    } else {
      ctx.fillStyle = "#cbd4dc";
      if (held === "axe") ctx.fillRect(0, -15, 7, 7);
      else ctx.fillRect(-6, -15, 14, 3);
    }
    ctx.restore();
  }
  ctx.fillStyle = "#2f7ad0";
  ctx.beginPath();
  ctx.roundRect(x - 7, y - 9, 14, 14, 3);
  ctx.fill();
  ctx.fillStyle = "#f2c9a0";
  ctx.beginPath();
  ctx.arc(x, y - 15, 7, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#4a2c17";
  ctx.beginPath();
  if (dir.y < -0.3) ctx.arc(x, y - 15, 7.3, 0, 7);
  else ctx.arc(x, y - 16, 7.3, Math.PI, 0);
  ctx.fill();
  if (dir.y >= -0.3) {
    ctx.fillStyle = "#222";
    const ex = dir.x * 2.5;
    ctx.fillRect(x - 3 + ex, y - 14, 2, 2);
    ctx.fillRect(x + 1.5 + ex, y - 14, 2, 2);
  }
}
