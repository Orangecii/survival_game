import { pixels } from "../../../rendering/Pixels";
import type { Farm } from "../../farming/Farming";
import { growTime } from "../../farming/Farming";
import { Config } from "../../../config/game.config";
import type { Game } from "../../../core/Game";
import { Buildings, buildRange } from "../../../data/buildings";
import type { Point } from "../../../utils/math";
import { createWorldSprites } from "../../../rendering/WorldSprites";
import { tileCenter } from "../../../world/Tile";
import type { BuildMode } from "../BuildingSystem";

// Mỗi công trình chiếm một ô. Cả thanh công cụ và bản xem trước dùng chung hình trên đảo.
export function drawBuilding(
  ctx: CanvasRenderingContext2D,
  kind: BuildMode,
  x: number,
  y: number,
  open = false,
  farm?: Farm,
) {
  ctx.save();
  ctx.translate(tileCenter(x), tileCenter(y));
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const poly = (points: number[][], color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [a, b] of points) ctx.lineTo(a, b);
    ctx.closePath();
    ctx.fill();
  };
  if (kind !== "remove" && kind !== "fire") {
    ctx.beginPath();
    ctx.ellipse(1, 10, 16, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#10231d55";
    ctx.fill();
  }
  if (kind === "floor") {
    rect(-16, -16, 32, 32, "#603d32");
    for (let i = 0; i < 4; i++) {
      rect(-16, -16 + i * 8, 32, 7, i % 2 ? "#aa714d" : "#bf8657");
      rect(-16, -16 + i * 8, 32, 2, "#dda166");
      rect(i * 7 - 13, -12 + i * 8, 6, 1, "#89543a");
    }
  } else if (kind === "roof") {
    for (let i = 0; i < 4; i++) {
      rect(-16, -18 + i * 8, 32, 10, "#613d31");
      rect(-16, -18 + i * 8, 32, 7, i % 2 ? "#a94c38" : "#bf6042");
      rect(-16, -18 + i * 8, 32, 2, "#ef9856");
      for (let j = 0; j < 3; j++) rect(-13 + j * 11 + (i % 2) * 4, -18 + i * 8, 2, 7, "#803f33");
    }
  } else if (kind === "tower") {
    pixels(
      ctx,
      [
        "......pk.....",
        "......k......",
        ".....kok.....",
        "....koyok....",
        "...koyyyok...",
        "..koyyyyoob..",
        ".korrrrrrrob.",
        "kbbbbbbbbbbbk",
        ".kd..ywy..dk.",
        ".kd..oyo..dk.",
        ".kd..o.o..dk.",
        "kyyyyyyyyyyyk",
        "kmdmdmdmdmdmk",
        ".kbmmmmmmmbk.",
        "..kmk...kmk..",
        "..kmdk.kdmk..",
        "..kmkmdmkmk..",
        "..kmk.k.kmk..",
        ".kmmk...kmmk.",
        ".kbbk...kbbk.",
      ],
      0,
      14,
    );
  } else if (kind === "trap") {
    pixels(
      ctx,
      [
        "..w...w...w..",
        "..a...a...a..",
        ".kaukaukauk..",
        "kdddddddddddk",
        "kmmmwmmmwmmmk",
        "kbwbaubbaubbk",
        ".kaukaubaubk.",
        ".kbbbbbbbbbk.",
      ],
      0,
      10,
    );
  } else if (kind === "bed") {
    pixels(
      ctx,
      [
        "kbbbbbbbbk",
        "kmwwwwwwmk",
        "kbwaaaawbk",
        "kmwwwwwwmk",
        "krrrrrrrrk",
        "kpppppprrk",
        "kpppppprrk",
        "kpppppprrk",
        "kyyyyyyyyk",
        "krrrrrrrrk",
        "kmmmmmmmmk",
        "kbbbbbbbbk",
        "kk......kk",
      ],
      0,
      13,
    );
  } else if (kind === "bench") {
    pixels(
      ctx,
      [
        "..aa......kk..",
        ".auu.....kaak.",
        "...d.....kukk.",
        ".bbdbbbbbdbbb.",
        "koydyyyyydyyok",
        "kmyyyyyyyymmmk",
        "kddddddddddddk",
        ".kmk......kmk.",
        ".kmkmmmmmmdmk.",
        ".kbk......kbk.",
      ],
      0,
      11,
    );
  } else if (kind === "upgrade") {
    pixels(
      ctx,
      [
        ".....w.....",
        "....wiw....",
        "...wiiiw...",
        "..wiiiiiw..",
        ".wiiiiiiiw.",
        "wwwwiiiwwww",
        "...kiiik...",
        "...keeek...",
        "...ktttk...",
        "...kkkkk...",
      ],
      0,
      10,
    );
  } else if (kind === "wall" || kind === "gate") {
    const post = (left: number, top: number) => {
      rect(left, top, 6, 11 - top, "#4d3023");
      rect(left + 1, top + 1, 4, 9 - top, "#996038");
      rect(left + 1, top + 1, 1, 9 - top, "#c3884b");
      rect(left, top, 6, 3, "#e0ab69");
    };
    if (kind === "wall") {
      for (let i = 0; i < 5; i++) post(-15 + i * 6, -14 + (i % 2) * 2);
      for (const level of [-8, 4]) {
        rect(-16, level, 32, 5, "#643c29");
        rect(-16, level, 32, 3, "#b67941");
        rect(-16, level, 32, 1, "#daa662");
        for (const left of [-13, 11]) rect(left, level + 1, 2, 2, "#443633");
      }
    } else {
      post(-16, -17);
      post(10, -17);
      if (!open) {
        rect(-10, -8, 20, 17, "#593a2c");
        for (let left = -9; left <= 6; left += 5) rect(left, -8, 4, 16, "#b47138");
        poly(
          [
            [-10, 5],
            [8, -9],
            [10, -6],
            [-8, 9],
          ],
          "#e3ae61",
        );
        for (const level of [-10, 5]) rect(-11, level, 22, 3, "#885431");
        rect(4, -3, 7, 5, "#494446");
        rect(5, -2, 4, 2, "#edc067");
      } else {
        rect(-11, -15, 3, 24, "#dca060");
        rect(-6, 7, 15, 2, "#ffdf9188");
      }
      for (const left of [-16, 10]) rect(left, -12, 6, 3, "#435566");
    }
  } else if (kind === "tent") {
    poly(
      [
        [-16, 9],
        [-3, -16],
        [5, -16],
        [16, 10],
      ],
      "#5b3c2b",
    );
    poly(
      [
        [-15, 7],
        [-3, -15],
        [1, -14],
        [-3, 9],
      ],
      "#e3a13e",
    );
    poly(
      [
        [-4, 9],
        [1, -15],
        [14, 9],
      ],
      "#ffc75f",
    );
    poly(
      [
        [-5, 10],
        [1, -12],
        [9, 10],
      ],
      "#4a302c",
    );
    poly(
      [
        [-3, 10],
        [1, -6],
        [6, 10],
      ],
      "#251e26",
    );
    poly(
      [
        [-14, 7],
        [-3, -14],
        [-8, 7],
      ],
      "#ffc966",
    );
    rect(-5, -16, 10, 2, "#765137");
    rect(0, -18, 2, 4, "#553022");
    rect(-7, 9, 18, 2, "#e79444");
  } else if (kind === "plot") {
    rect(-15, -9, 30, 21, "#643523");
    for (const top of [-9, -2, 5])
      rect(-14, top, 28, 4, farm?.stage === "growing" ? "#975737" : "#c07f43");
    for (const dx of [-9, 0, 9]) {
      if (farm?.stage === "empty") continue;
      const h = farm?.stage === "dry" ? 5 : farm?.stage === "growing" ? 9 + farm.hours : 19;
      rect(dx - 1, 6 - h, 2, h, "#326c31");
      poly(
        [
          [dx, 6],
          [dx - 6, 0 - h / 3],
          [dx, 1],
        ],
        "#7dbe43",
      );
      poly(
        [
          [dx, 2],
          [dx + 6, -h / 2],
          [dx, -3],
        ],
        "#a5d248",
      );
      if (!farm || farm.stage === "ready") rect(dx - 2, -11, 4, 8, "#ffcf44");
    }
  } else if (kind === "coop") {
    rect(-12, -6, 24, 17, "#b06d3e");
    rect(-7, -4, 14, 14, "#523024");
    poly(
      [
        [-16, -4],
        [0, -16],
        [16, -4],
      ],
      "#73382b",
    );
    poly(
      [
        [-13, -7],
        [0, -16],
        [14, -7],
      ],
      "#df6343",
    );
    rect(-6, 2, 12, 8, "#fff0c2");
    rect(0, -2, 6, 6, "#fff8dc");
    rect(1, -4, 4, 2, "#e94a28");
    rect(5, 1, 4, 2, "#ff9d36");
    rect(3, -1, 2, 2, "#231522");
    rect(-15, 9, 30, 3, "#e6a85f");
    if (farm?.stage === "ready") {
      rect(-12, 4, 4, 5, "#ffefbf");
      rect(9, 4, 4, 5, "#ffefbf");
    }
  } else if (kind === "chest") {
    rect(-14, -9, 28, 21, "#452d26");
    rect(-13, -8, 26, 18, "#ad642f");
    rect(-12, -10, 24, 4, "#e2a551");
    rect(-13, -5, 26, 3, "#d08538");
    rect(-13, 0, 26, 2, "#54352c");
    for (const left of [-11, 8]) {
      rect(left, -9, 3, 19, "#3c4850");
      rect(left, -9, 3, 4, "#a8bcc0");
    }
    rect(-4, -3, 8, 9, "#653927");
    rect(-3, -2, 6, 7, "#ffce63");
    rect(-1, 0, 2, 3, "#58382b");
  } else if (kind === "fire") {
    ctx.translate(-16, -16);
    createWorldSprites(ctx).drawFire(0, 0, true, 0);
  } else {
    ctx.rotate(Math.PI / 4);
    rect(-2, -4, 5, 21, "#dc995b");
    rect(-11, -9, 23, 8, "#9aafb9");
    rect(-11, -9, 23, 2, "#d5e9e9");
    rect(-4, -10, 8, 10, "#626e77");
  }
  if (farm && farm.stage !== "empty") {
    rect(-13, 12, 26, 4, "#1a2d28");
    rect(
      -12,
      13,
      farm.stage === "dry" ? 24 : (24 * farm.hours) / growTime,
      2,
      farm.stage === "dry" ? "#ff9653" : farm.stage === "ready" ? "#ffef81" : "#79e8be",
    );
    if (farm.stage === "ready") {
      rect(-2, -23, 4, 6, "#ffe178");
      rect(-2, -16, 4, 2, "#ffe178");
    }
  }
  ctx.restore();
}

export function drawBuildPreview(ctx: CanvasRenderingContext2D, game: Game, point: Point) {
  const mode = game.building.mode;
  if (!mode) return;
  const { player, world } = game;
  const size = Config.tileSize;
  const reason = game.building.blockedReason(game, point);
  const removing = mode === "remove";
  const color = reason ? "#ff847b" : removing ? "#ffd17c" : "#82ffd1";
  ctx.save();
  const radius = Math.ceil(buildRange);
  const px = Math.floor(player.x / size),
    py = Math.floor(player.y / size);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#e5fff84a";
  for (let y = py - radius; y <= py + radius; y++) {
    for (let x = px - radius; x <= px + radius; x++) {
      if (Math.hypot(tileCenter(x) - player.x, tileCenter(y) - player.y) <= buildRange * size)
        ctx.strokeRect(x * size + 0.5, y * size + 0.5, size - 1, size - 1);
    }
  }
  const { x, y } = point;
  const structure = world.structureAt(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color + "45";
  ctx.lineWidth = 2;
  ctx.fillRect(x * size, y * size, size, size);
  ctx.strokeRect(x * size + 1, y * size + 1, size - 2, size - 2);
  if (!structure && !removing && !world.isSolid(x, y) && (px !== x || py !== y)) {
    ctx.globalAlpha = reason ? 0.46 : 0.85;
    drawBuilding(ctx, mode, x, y);
    ctx.globalAlpha = 1;
  }
  let label = reason;
  if (!label) {
    if (mode === "upgrade") label = structure?.level === 2 ? "Sửa chữa" : "Nâng lên cấp 2";
    else if (mode !== "remove") label = "Đặt " + Buildings[mode].name.toLowerCase();
    else if (structure) label = "Tháo " + Buildings[structure.kind].name.toLowerCase();
    else label = world.floorAt(x, y)?.roof ? "Tháo mái" : "Tháo sàn";
  }
  ctx.font = "bold 13px system-ui";
  ctx.textAlign = "center";
  const width = ctx.measureText(label).width + 18;
  const { e, f } = ctx.getTransform();
  const cx = Math.min(
    Config.viewWidth - e - width / 2 - 4,
    Math.max(width / 2 - e + 4, tileCenter(x)),
  );
  const above = y * size - 33;
  const coversPlayer =
    Math.abs(player.x - cx) < width / 2 + 10 && above < player.y + 12 && above + 24 > player.y - 24;
  const top = Math.min(
    Config.viewHeight - f - 28,
    Math.max(4 - f, coversPlayer ? (y + 1) * size + 8 : above),
  );
  ctx.fillStyle = "#101924ed";
  ctx.beginPath();
  ctx.roundRect(cx - width / 2, top, width, 24, 7);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(label, cx, top + 16);
  ctx.restore();
}
