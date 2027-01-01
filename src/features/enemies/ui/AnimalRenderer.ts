import { pixels } from "../../../rendering/Pixels";
import { ellipse } from "../../../rendering/canvas";
import type { Animal } from "../Animal";

function drawWolf(ctx: CanvasRenderingContext2D, wolf: Animal) {
  const red = wolf.kind === "raider";
  ctx.save();
  ctx.translate(Math.round(wolf.x), Math.round(wolf.y));
  ctx.scale(wolf.face, 1);
  ellipse(ctx, 0, 10, 16, 5, "#0a1a3059");
  const stride = Math.round(Math.sin(wolf.walk * 0.18) * 3);
  const colors: Record<string, string> = red
    ? { u: "#af3c35", a: "#f47944", f: "#652736", p: "#ffff8b" }
    : {};
  for (const dx of [-10, 8])
    pixels(
      ctx,
      ["uuf..ff", "uf...ff", "kf...kf", "kkk..kk"],
      dx,
      11 + (dx < 0 ? stride : -stride),
      2,
      colors,
    );
  pixels(
    ctx,
    [
      ".............u..u...",
      "............kauuuk..",
      "k...........kaaaauk.",
      "kuukkkkkkkkkaaaupuu.",
      ".kuaaaaaaaauuauuwwkk",
      "..kuuuuuuuuuuuwwwwk.",
      "...kufuuuffuuwwwkk..",
      "...kffaaaaffuwwk....",
      "....kkfffffffkk.....",
    ],
    0,
    6,
    2,
    colors,
  );
  ctx.restore();
}
export function drawAnimal(ctx: CanvasRenderingContext2D, a: Animal) {
  ctx.save();
  if (a.hit > 0) ctx.filter = "brightness(2)";
  if (a.kind === "wolf" || a.kind === "raider") {
    drawWolf(ctx, a);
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
      pixels(
        ctx,
        [
          "......w...w..",
          "......ww.ww..",
          "......ws.ws..",
          ".......wwww..",
          "......wwwwww.",
          "...wwwwwwwkw.",
          "..wwwwwwwwwwp",
          "wwwwwwwwwwww.",
          "wwwwwwwhhww..",
          "..hwwwhhwwh..",
          "...hhhhh.h...",
          "..www...www..",
        ],
        0,
        7,
        2,
        { h: "#ceab8b" },
      );
    } else {
      for (const dx of [-8, 8])
        pixels(ctx, ["bdd", "bbd", "bbk", "kkk"], dx, 10 + Math.round((stride * dx) / 5));
      pixels(
        ctx,
        [
          ".....bbbb...bb......",
          "...bddmmddbbdb......",
          "..bdmmmmmdddbdbb....",
          ".bdmmmmdddddddddb...",
          "b.dddddbbddddkddb...",
          "..bdddbbbdddbrdhhhb.",
          "..bdddbbbddddwhbshb.",
          "...bddbbbbbddwwhhb..",
          "....bbbbbbbbbbbb....",
        ],
        1,
        5,
        2,
        { d: "#794d39", m: "#996146", h: "#cc8061" },
      );
    }
  }
  ctx.restore();
}
