import { pixels } from "./Pixels";
import { biomeAt } from "../features/environment/Environment";
import { Config } from "../config/game.config";
import { tileCenter, type TileState } from "../world/Tile";
import { ellipse } from "./canvas";

export function createWorldSprites(ctx: CanvasRenderingContext2D) {
  function crown(x: number, y: number, pine: boolean, light: boolean) {
    const leaf = pine
      ? [
          ".......n.......",
          "......njj......",
          "......jjl......",
          ".....njjll.....",
          "....jjjlllg....",
          "...jjllllllg...",
          ".....ggggg.....",
          "....jjjlllg....",
          "...njjjllllg...",
          "..jjjjllllllg..",
          ".jjlllgllglggg.",
          "...ggggggggg...",
          "...njjjllllg...",
          "..njjjllljllg..",
          ".jjlljllgllggg.",
          "jlllgllggllgggg",
          ".ggggggggggggg.",
        ]
      : [
          ".....jjjjj.....",
          "...jnnjjjjl....",
          "..jnjjjjjjll...",
          "..jjjllljjjlg..",
          ".jjlllgglljllg.",
          ".llggljjjllllg.",
          "jjjljnnjjjgljlg",
          "njjjjjjjllllllg",
          "jjjllllllggllgg",
          "lllljllgggllggg",
          ".glllgllgggggg.",
          "..ggggggggggg..",
          "....ggggggg....",
        ];
    pixels(
      ctx,
      leaf,
      x,
      y,
      3,
      pine
        ? { n: "#91d595", j: "#489c70", l: "#2a805e", g: "#165143" }
        : light
          ? {}
          : { n: "#90d668", j: "#60ac55", l: "#358951", g: "#245f45" },
    );
  }
  function drawTree(x: number, y: number, tile: TileState, clock = 0) {
    const cx = tileCenter(x) + (tile.shake > 0 ? Math.sin(tile.shake * 70) * 2 : 0),
      by = y * Config.tileSize + 29;
    ellipse(ctx, cx + 2, by, 15, 5, "#142d2c44");
    if (tile.shake > 0) {
      ctx.fillStyle = "#ffe3a2";
      for (let n = 0; n < 6; n++) {
        const age = 1 - 4 * tile.shake;
        ctx.fillRect(
          cx + Math.sin(n * 4) * age * 26,
          by - 12 - 32 * age * (1 - age) + Math.cos(n) * age * 13,
          3,
          3,
        );
      }
    }
    if (tile.active) ellipse(ctx, cx + 7, by - 2, 20, 9, "#12342328");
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
    crown(
      cx + Math.round(Math.sin(clock * 1.8 + tile.shade * 10)),
      by - 9,
      tile.shade > 0.59 || biomeAt(x, y) === "pine",
      tile.shade < 0.42,
    );
  }
  function drawBush(x: number, y: number, tile: TileState) {
    const cx = tileCenter(x),
      cy = y * Config.tileSize + 19;
    ellipse(ctx, cx, cy + 9, 12, 4, "#0003");
    pixels(
      ctx,
      [
        ".....jjj.....",
        "...jjnjll....",
        "..njnjlljjl..",
        ".njjjllljjll.",
        "jjllljjlllllg",
        "jllljjlllglgg",
        "llgljllgggggg",
        ".ggggggggggg.",
        "...ggggggg...",
      ],
      cx,
      cy + 8,
      2,
    );
    if (tile.active)
      for (const [dx, dy] of [
        [-7, 0],
        [1, -4],
        [6, 1],
        [-1, 4],
      ])
        pixels(ctx, ["sp", "pr"], cx + dx, cy + dy + 1, 2, { p: "#f54656" });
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
    pixels(
      ctx,
      [
        "....aaaaa....",
        "...awwwaau...",
        "..awaaaauuu..",
        ".awaaaauuufu.",
        ".aaaaauuuufu.",
        "auuuuuuuuffff",
        "fuuuuuuffffff",
        ".fffffffffff.",
      ],
      cx,
      cy + 8,
      2,
      { w: "#cdd8de", u: "#6a7b8a", f: "#475463" },
    );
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
      const glow = ctx.createRadialGradient(cx, cy - 10, 0, cx, cy, 52);
      glow.addColorStop(0, "#ffaf3f9c");
      glow.addColorStop(1, "#ff8f1000");
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 52, cy - 54, 104, 106);
      for (let n = 0; n < 7; n++) {
        const age = (clock * 0.85 + n * 0.24) % 1;
        ctx.fillStyle = n % 2 ? "#ffb23b" : "#ffee83";
        ctx.fillRect(
          Math.round(cx + Math.sin(n * 22 + age * 6) * age * 12),
          cy - 7 - Math.floor(37 * age),
          2,
          2,
        );
      }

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
