import { ellipse } from "../../../rendering/canvas";
import { pixels } from "../../../rendering/Pixels";
import type { Player } from "../Player";
const body = [
  "...kkkkkk...",
  "..koyyyook..",
  "..kywyyoob..",
  ".kppppppprk.",
  "kyyyyyyyyyok",
  ".kbbsssssdk.",
  "..kssksksk..",
  "..kshssshk..",
  ".kdrpppprtk.",
  ".kdetiiette.",
  ".kbetteettk.",
  "..kbmyymbk..",
  "..kuffffuk..",
];
const back = [
  ".kbbbbbbbdk.",
  "..kbbbbbdk..",
  "..kdddddbk..",
  ".ktrpppprtk.",
  ".kkmoooomkk.",
  ".kboyyyymbk.",
  "..kmdymmdk..",
  "..kuuuuufk..",
];
export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: Player,
  clock = 0,
  afloat = false,
) {
  const stride = player.moving ? Math.round(Math.sin(player.walk * 12) * 3) : 0;
  const x = Math.round(player.x),
    y = Math.round(player.y);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(player.dir.x < 0 ? -1 : 1, 1);
  ellipse(ctx, 2, 11, 13, 5, "#15233855");
  const bob = afloat ? Math.round(Math.sin(clock * 4) * 1.6) : 0;
  if (afloat) {
    pixels(
      ctx,
      [
        ".bbbbbbbbbbbbbbbb.",
        "bmyyyyyyyyyyyyyymb",
        "bmmmdmmmmmmmmdmmmb",
        "byyybyyyyyyyybyymb",
        "bmmmdmmmmmmmmdmmmb",
        "byyybyyyyyyyybyymb",
        "bdddbddddddddbdddb",
        ".bbbbbbbbbbbbbbbb.",
      ],
      0,
      18 + bob,
    );
  }
  ctx.translate(0, bob);
  for (const side of [-1, 1]) {
    pixels(ctx, ["kufk", "kffk", "kbbk", "kkk."], side * 5, 12 + (afloat ? 0 : side * stride));
    pixels(ctx, ["ktk", "kek", "ksk", "khk", ".k."], side * 10, 4 - side * stride);
  }
  const facing = player.dir.y < -0.35 ? [...body.slice(0, 5), ...back] : body;
  pixels(
    ctx,
    facing,
    0,
    6 - (Math.abs(stride) > 1 ? 1 : 0),
    2,
    player.inventory.count("armor") ? { t: "#723c2d", e: "#af6135", i: "#f7bf5f" } : {},
  );
  const held = player.inventory.held?.id;
  if (
    held === "axe" ||
    held === "pick" ||
    held === "torch" ||
    held === "rod" ||
    held === "sword" ||
    held === "spear"
  ) {
    ctx.translate(11, -stride);
    ctx.rotate(held === "rod" ? 0.55 : 0.27);
    ctx.fillStyle = "#6a3c27";
    ctx.fillRect(-2, -15, 4, 18);
    ctx.fillStyle = "#df9755";
    ctx.fillRect(-1, -15, 2, 17);
    if (held === "torch") pixels(ctx, ["..y..", ".po..", "powp.", "oyyop", ".yy.."], 0, -10);
    if (held === "rod") {
      ctx.fillRect(-1, -26, 2, 14);
      ctx.rotate(-0.55);
      ctx.fillStyle = "#fff5bc";
      ctx.fillRect(13, -22, 1, 14);
      ctx.fillStyle = "#f46f50";
      ctx.fillRect(12, -10, 3, 5);
    }
    if (held === "pick") pixels(ctx, [".aaaaa.", "auumuua", "u..d..u"], 0, -10);
    if (held === "axe") pixels(ctx, ["..aaa.", "dmuaaw", "..uaaw", "...ua."], 2, -9);
    if (held === "sword" || held === "spear")
      pixels(ctx, [".w.", "awa", ".a.", ".a.", ".u.", "yyy"], 0, held === "sword" ? -5 : -13);
  }
  ctx.restore();
}
