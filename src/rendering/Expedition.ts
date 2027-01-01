import type { Game } from "../core/Game";
import { bloodMoon } from "../features/defense/Defense";
import { incidents } from "../features/adventure/Events";
import { islands } from "../world/Islands";
import { biomes, region, skies } from "../features/environment/Environment";
import { Config } from "../config/game.config";
import { Tile, tileCenter, type TileState } from "../world/Tile";
import { ellipse } from "./canvas";
export function cavernSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tile: TileState,
  cave: boolean,
) {
  ctx.save();
  ctx.translate(tileCenter(x), tileCenter(y));
  const portal = tile.type === Tile.PORTAL;
  const tint = portal
    ? cave
      ? "#ffca74"
      : "#6cf1da"
    : tile.type === Tile.IRON
      ? "#ff9863"
      : "#5ce6ff";
  ellipse(ctx, 0, 8, 16, 5, "#0e172750");
  if (portal) {
    ellipse(ctx, 0, 0, 18, 14, "#31384b");
    ctx.fillStyle = "#0b1823";
    ctx.fillRect(-11, -4, 22, 14);
    for (const [dx, dy] of [
      [-16, -6],
      [-12, -14],
      [-6, -19],
      [3, -17],
      [9, -10],
      [11, -1],
      [-18, 1],
    ]) {
      ctx.fillStyle = "#556479";
      ctx.fillRect(dx, dy, 8, 11);
      ctx.fillStyle = "#8796a6";
      ctx.fillRect(dx, dy, 8, 3);
    }
    ctx.fillStyle = tint;
    ctx.fillRect(-5, -13, 10, 3);
    ctx.font = "bold 16px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(cave ? "↑" : "↓", 0, 8);
  } else {
    ellipse(ctx, 0, 4, 13, 7, "#283345");
    if (tile.active) {
      ctx.shadowColor = tint;
      ctx.shadowBlur = 9;
      for (const [dx, h] of [
        [-7, 12],
        [0, 21],
        [7, 15],
      ]) {
        ctx.fillStyle = tint;
        ctx.beginPath();
        ctx.moveTo(dx - 5, 4);
        ctx.lineTo(dx, 4 - h);
        ctx.lineTo(dx + 5, 0);
        ctx.lineTo(dx + 1, 7);
        ctx.fill();
        ctx.fillStyle = "#ffffff9c";
        ctx.fillRect(dx - 1, 8 - h, 2, h / 2);
      }
    }
  }
  ctx.restore();
}

export function drawClimate(ctx: CanvasRenderingContext2D, game: Game) {
  const { viewWidth: w, viewHeight: h } = Config;
  const sky = game.weather;
  if (sky === "clear" || sky === "cave") return;
  ctx.save();
  if (bloodMoon(game)) ctx.globalAlpha = 0.24;
  ctx.fillStyle = sky === "heat" ? "#ffaa351f" : sky === "fog" ? "#ccdeef31" : "#2846753a";
  ctx.fillRect(0, 0, w, h);
  if (sky === "rain") {
    ctx.beginPath();
    ctx.strokeStyle = "#def6ff88";
    ctx.lineWidth = 1.2;
    const storm = game.events.kind === "storm";
    for (let i = 0; i < (storm ? 390 : 170); i++) {
      const y = ((i * 139.4 + game.clock * (storm ? 510 : 345)) % (h + 16)) - 12;
      const x = (i * 77.3 - y * 0.28 + w) % w;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (storm ? 12 : -4), y + 12);
    }
    ctx.stroke();
  } else if (sky === "fog") {
    for (let i = 0; i < 6; i++) {
      const x = ((game.clock * 17 + i * 247) % (w + 500)) - 250;
      const y = (i * 157) % h;
      const fog = ctx.createRadialGradient(x, y, 0, x, y, 240);
      fog.addColorStop(0, "#daeaff62");
      fog.addColorStop(1, "#daeaff00");
      ctx.fillStyle = fog;
      ctx.fillRect(x - 240, y - 240, 480, 480);
    }
  }
  ctx.restore();
}

export function expeditionHUD(ctx: CanvasRenderingContext2D, game: Game, tracker: boolean) {
  ctx.save();
  ctx.font = "600 12px system-ui";
  const pill = (text: string, x: number, y: number, color: string) => {
    ctx.fillStyle = "#0e1d2de0";
    ctx.beginPath();
    ctx.roundRect(x, y, ctx.measureText(text).width + 20, 24, 8);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillText(text, x + 10, y + 16);
  };
  const outside = !game.world.cave;
  const island = islands.find(
    (i) => Math.hypot(game.player.x - tileCenter(i.x), game.player.y - tileCenter(i.y)) < 240,
  );
  const place = outside
    ? (island?.name ??
        (game.world.onWater(game.player) ? "Trên biển" : biomes[region(game.player)])) +
      " · " +
      skies[game.weather]
    : "Hang tinh thể · Lối ra phía tây";
  pill(place, 12, game.player.inventory.count("armor") ? 79 : 52, "#daf7f5");
  if (tracker && !game.building.mode) {
    const next = game.progress.next;
    const title = next?.title ?? "Đã phát tín hiệu cứu hộ";
    pill(
      "N   " + title + (next?.id === "wood" ? " · " + game.progress.logs + "/3" : ""),
      12,
      Config.viewHeight - 36,
      "#ffdf99",
    );
  }
  const level = game.skills;
  pill(
    `P   Cấp ${level.level}${level.points ? " · +" + level.points + " điểm" : ""}${game.player.sailing ? " · Bè (V)" : ""}`,
    12,
    game.player.inventory.count("armor") ? 107 : 80,
    "#87eed7",
  );
  if (outside && bloodMoon(game))
    pill("Trăng máu · Đợt " + game.defense.wave + "/3", 210, 12, "#ff9e99");
  else if (outside && game.events.kind) pill(incidents[game.events.kind], 210, 12, "#ffcc8a");
  if (game.accolade.remaining > 0) pill("★  " + game.accolade.text, 12, 137, "#83f6d5");
  ctx.restore();
}
