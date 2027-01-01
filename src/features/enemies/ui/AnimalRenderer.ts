import { ellipse } from "../../../rendering/canvas";
import type { Animal } from "../Animal";

function drawWolf(ctx: CanvasRenderingContext2D, wolf: Animal, clock: number) {
  const x = wolf.x,
    y = wolf.y,
    face = wolf.face,
    leg = Math.sin(clock * 14) * 2;
  ellipse(ctx, x, y + 9, 13, 4, "#0004");
  ctx.fillStyle = "#4d5059";
  ctx.fillRect(x - 9, y + 2 + leg, 3, 7);
  ctx.fillRect(x + 6, y + 2 - leg, 3, 7);
  ellipse(ctx, x, y, 14, 8, "#6b6f78");
  ctx.strokeStyle = "#6b6f78";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - face * 13, y - 1);
  ctx.lineTo(x - face * 20, y - 7);
  ctx.stroke();
  ellipse(ctx, x + face * 13, y - 4, 7, 6, "#7b7f88");
  ctx.fillStyle = "#6b6f78";
  ctx.beginPath();
  ctx.moveTo(x + face * 10, y - 8);
  ctx.lineTo(x + face * 12, y - 14);
  ctx.lineTo(x + face * 15, y - 8);
  ctx.fill();
  ctx.fillStyle = "#ff3b3b";
  ctx.fillRect(x + face * 14 - 1, y - 6, 3, 2);
  ctx.fillStyle = "#222";
  ctx.fillRect(x + face * 19 - 1.5, y - 3, 3, 3);
}

export function drawAnimal(ctx: CanvasRenderingContext2D, a: Animal) {
  ctx.save();
  if (a.hit > 0) ctx.filter = "brightness(2)";
  if (a.kind === "wolf") {
    drawWolf(ctx, a, a.walk / 72);
  } else {
    ctx.translate(a.x, a.y);
    ctx.scale(a.face, 1);
    ellipse(ctx, 0, 8, a.half + 4, 4, "#14293050");
    const stride = Math.sin(a.walk * 0.18);
    if (a.kind === "bat") {
      ctx.translate(0, -5 + Math.sin(a.walk / 7) * 2);
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.rotate(stride * 0.4);
        ctx.beginPath();
        ctx.moveTo(2, -3);
        ctx.quadraticCurveTo(12, -14, 20, -9);
        ctx.quadraticCurveTo(15, -6, 16, 1);
        ctx.quadraticCurveTo(10, -4, 8, 4);
        ctx.lineTo(3, 6);
        ctx.fillStyle = "#563c77";
        ctx.fill();
        ctx.strokeStyle = "#bd98da";
        ctx.stroke();
        ctx.restore();
      }
      ellipse(ctx, 0, -1, 7, 8, "#282039");
      ctx.fillStyle = "#38314f";
      ctx.fillRect(-6, -11, 3, 7);
      ctx.fillRect(3, -11, 3, 7);
      ctx.fillStyle = "#ffb35d";
      ctx.fillRect(-4, -3, 3, 2);
      ctx.fillRect(2, -3, 3, 2);
    } else if (a.kind === "guardian") {
      const gem = a.warning > 0 ? "#ffad50" : "#80f8ee";
      const block = (x: number, y: number, w: number, h: number) => {
        ctx.fillStyle = "#20283d";
        ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
        ctx.fillStyle = "#59647c";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#8b9cae";
        ctx.fillRect(x, y, w, 3);
      };
      for (const dir of [-1, 1]) {
        block(dir * 7 - 5, 2 + dir * stride * 2, 10, 10);
        block(dir * 16 - 6, a.warning > 0 ? -28 : -13 + dir * stride * 2, 12, 18);
      }
      block(-12, -15, 24, 20);
      block(-9, -24, 18, 13);
      ctx.fillStyle = "#152032";
      ctx.fillRect(-6, -20, 13, 6);
      ctx.fillStyle = gem;
      ctx.fillRect(-4, -18, 4, 2);
      ctx.fillRect(2, -18, 4, 2);
      ctx.translate(0, -5);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -4, 8, 8);
    } else if (a.kind === "rabbit") {
      ctx.translate(0, -Math.max(0, stride) * 5);
      ellipse(ctx, -2, 5, 8, 3, "#bc9875");
      ellipse(ctx, -9, 0, 4, 4, "#fff7e6");
      ellipse(ctx, -2, 0, 9, 7, "#ebd6b6");
      ellipse(ctx, 2, -11, 2.8, 8, "#f8e4c4", -0.38);
      ellipse(ctx, 8, -12, 2.6, 8, "#f8e4c4", 0.1);
      ellipse(ctx, 8, -13, 1.1, 5, "#e49589", 0.1);
      ellipse(ctx, 6, -4, 6, 6, "#fff0d7");
      ellipse(ctx, 8, -5, 1.45, 1.6, "#302635");
      ellipse(ctx, 12, -2, 1.4, 1, "#cb7964");
    } else {
      ctx.fillStyle = "#493128";
      ctx.fillRect(-10, 1 + stride * 2, 5, 9);
      ctx.fillRect(6, 1 - stride * 2, 5, 9);
      ellipse(ctx, -2, -3, 16, 11, "#634335");
      ellipse(ctx, -6, -6, 11, 6, "#895f44");
      ellipse(ctx, 10, -2, 9, 8, "#80523c");
      ellipse(ctx, 6, -10, 3, 5, "#513530", -0.6);
      ellipse(ctx, 17, 1, 5, 4, "#c58870");
      ellipse(ctx, 12, -4, 1.6, 1.5, "#211927");
      ellipse(ctx, 18, 0, 1, 1.5, "#5d3837");
      ctx.fillStyle = "#fff4d7";
      ctx.beginPath();
      ctx.moveTo(11, 4);
      ctx.lineTo(18, -4);
      ctx.lineTo(16, 6);
      ctx.fill();
    }
  }
  ctx.restore();
}
