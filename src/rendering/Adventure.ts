import type { Game } from "../core/Game";
import type { Point } from "../utils/math";
import { islands, resident, treasures, vault } from "../world/Islands";
import { tileCenter } from "../world/Tile";
import { pixels } from "./Pixels";
import { ellipse } from "./canvas";

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const size = 3 + Math.round(2 * Math.sin(time * 5 + x));
  ctx.fillStyle = "#fff4c4";
  ctx.fillRect(x - size, y - 1, size * 2, 2);
  ctx.fillRect(x - 1, y - size - 2, 2, size * 2 + 4);
}
function ruins(ctx: CanvasRenderingContext2D, p: Point, read: boolean, time: number) {
  const x = tileCenter(p.x),
    y = tileCenter(p.y);
  ellipse(ctx, x, y + 10, 19, 6, "#11203366");
  pixels(
    ctx,
    [
      ".aaaaaaaaaaaaa.",
      "auuuuuuuuuuuuuu",
      "afffffffffffffu",
      ".uua.......auu.",
      ".uuf...w...uuf.",
      ".uuf..wiw..uuf.",
      ".uuf...i...uuf.",
      ".uuf.......uuf.",
      ".auf..aaa..auf.",
      ".uuf..uuf..uuf.",
      "auuuaauuuaaauuu",
      "uffffffffffffff",
    ],
    x,
    y + 11,
    3,
    read ? { i: "#a5eaa8", w: "#48c584" } : { i: "#bd8dff", w: "#f4d7ff" },
  );
  if (!read) sparkle(ctx, x, y - 31, time);
}
export function drawLandmarks(ctx: CanvasRenderingContext2D, g: Game) {
  const v = g.voyage;
  if (g.world.cave) {
    ruins(ctx, vault, v.opened, g.clock);
    return;
  }
  const wave = Math.round(Math.sin(g.clock * 4) * 2);
  for (const [index, i] of islands.entries()) {
    if (
      Math.abs(g.player.x - tileCenter(i.x)) > 1000 ||
      Math.abs(g.player.y - tileCenter(i.y)) > 800
    )
      continue;
    const tint = ["#d7524a", "#389cd2", "#9956b6"][index];
    for (let j = 0; j < 8; j++) {
      ctx.fillStyle = j % 2 ? "#d7c598a6" : "#8e958aaf";
      ctx.fillRect(tileCenter(i.x) - j * 8 - 4, tileCenter(i.y) + j * 4 - 2, 9, 6);
    }
    ruins(ctx, i, v.fragments.includes(index), g.clock);
    const r = resident(i),
      x = tileCenter(r.x),
      y = tileCenter(r.y);
    // Mái vải ở quầy hàng
    pixels(
      ctx,
      [
        "...ddddddddddddd...",
        "..ppwwwpppwwwpppw..",
        ".pppwwwpppwwwpppww.",
        "pppwwwpppwwwpppwwwp",
        "rrrhhhrrrhhhrrrhhhr",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
        ".db.............bd.",
      ],
      x,
      y + 7,
      3,
      { p: tint },
    );
    ellipse(ctx, x, y + 9, 20, 5, "#18243250");
    pixels(
      ctx,
      [
        "...yyy...",
        "..yoyoy..",
        ".yyyyyyy.",
        "yyyyyyyyy",
        ".bddsssb.",
        ".bsksskb.",
        ".bdshssb.",
        "..btttb..",
        ".ktiettk.",
        "sktieetks",
        ".ktieetk.",
        ".ktetttk.",
        "..bk.bk..",
      ],
      x,
      y + 11,
      2,
      { e: ["#e85e46", "#6dcaf2", "#c977e0"][index] },
    );
    pixels(
      ctx,
      [
        ".yy...i....y..oo.",
        "oyyy.iii..myyooo.",
        "yyyyyyyyyyyyyyyyy",
        "dmmdmmmdmmmdmmmdm",
        "bddbdddbdddbdddbd",
      ],
      x,
      y + 13,
      3,
      { i: tint },
    );
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold 12px system-ui";
    ctx.fillStyle = "#122837de";
    ctx.fillRect(x - 20, y - 26, 40, 14);
    ctx.fillStyle = "#ffde91";
    ctx.fillText(i.resident, x, y - 15);
    ctx.restore();
  }
  for (const [id, p] of treasures.entries()) {
    if (v.found.includes(id)) continue;
    const x = tileCenter(p.x),
      y = tileCenter(p.y);
    ellipse(ctx, x, y, 19, 11, "#12cfce77");
    pixels(ctx, ["..wwiww..", ".iwiiiwi.", "ieeiiieei", ".teeeett.", "..ttttt.."], x, y + 6 + wave);
    sparkle(ctx, x + 4, y - 10 + wave, g.clock);
    sparkle(ctx, x - 9, y - 3 - wave, g.clock);
  }
  for (const p of v.nets) {
    const x = tileCenter(p.x),
      y = tileCenter(p.y) + wave;
    pixels(
      ctx,
      ["oyyyyyyyyyo", "w.aw..wa..w", "w..awwa...w", "w.ww..ww..w", "waw.aa..w.w", "oyyyyyyyyyo"],
      x,
      y + 7,
    );
    if (p.ready <= g.time) sparkle(ctx, x, y - 12, g.clock);
  }
}

export function drawAdventure(ctx: CanvasRenderingContext2D, g: Game) {
  if (g.world.cave) return;
  const v = g.voyage,
    wave = Math.round(Math.sin(g.clock * 4) * 2);
  if (v.cast) {
    const x = tileCenter(v.cast.x),
      y = tileCenter(v.cast.y);
    ctx.strokeStyle = "#fff6cd";
    ctx.beginPath();
    ctx.moveTo(g.player.x + (g.player.dir.x < 0 ? -24 : 24), g.player.y - 22);
    ctx.lineTo(x, y + wave);
    ctx.stroke();
    pixels(ctx, [".p.", "ppp", "www", ".o."], x, y + wave);
    if (g.clock >= v.cast.ready) sparkle(ctx, x, y - 14, g.clock * 2);
  }
  for (const p of g.events.spots) {
    const x = tileCenter(p.x),
      y = tileCenter(p.y) + wave;
    if (g.events.kind === "fire") {
      for (let i = 0; i < 5; i++)
        pixels(
          ctx,
          ["..o..", ".po..", "pppop", "poyop", ".oyo."],
          x + i * 6 - 12,
          y - Math.round(Math.sin(g.clock * 9 + i) * 7),
          3,
        );
    } else if (g.events.kind === "wreck") {
      pixels(
        ctx,
        [
          ".......b.......",
          ".......by......",
          ".......bww.....",
          ".......bwww....",
          ".......bwwww...",
          ".......bwwwww..",
          ".......b.......",
          "bmmmmmmbmmmmmmb",
          ".bdddddddddddb.",
          "..bbbbbbbbbbb..",
        ],
        x,
        y + 10,
        3,
      );
    } else
      pixels(
        ctx,
        [
          "yyyyyyyyyy",
          "ymddddddmy",
          "ydmddddmdy",
          "yddmddmddy",
          "ydddmmdddy",
          "yddmddmddy",
          "ydmddddmdy",
          "ymddddddmy",
          "yyyyyyyyyy",
        ],
        x,
        y + 10,
      );
    sparkle(ctx, x, y - 25, g.clock);
  }
  for (const s of g.defense.shots) {
    ctx.strokeStyle = "#ffdf85";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 8);
    ctx.lineTo(s.tx, s.ty);
    ctx.stroke();
  }
}
