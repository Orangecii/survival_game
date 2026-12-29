"use strict";

function createSprites(ctx) {
  function ellipse(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 7);
    ctx.fill();
  }

  function drawPine(cx, base) {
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

  function drawTree(x, y, tile) {
    const cx = tileCenter(x) + (tile.shake > 0 ? Math.sin(tile.shake * 70) * 2 : 0),
      by = y * Config.tileSize + 29;
    ellipse(cx + 2, by, 15, 5, "#142d2c44");
    if (!tile.active) {
      ctx.fillStyle = "#7a5230";
      ctx.fillRect(cx - 5, by - 8, 10, 8);
      ellipse(cx, by - 8, 5, 2.5, "#a47848");
      return;
    }
    ctx.fillStyle = "#6b4426";
    ctx.fillRect(cx - 4, by - 16, 8, 16);
    ctx.fillStyle = "#a47141";
    ctx.fillRect(cx - 3, by - 14, 2, 13);
    if (tile.shade > 0.59) {
      drawPine(cx, by);
      return;
    }
    const light = tile.shade < 0.42;
    ellipse(cx, by - 23, 17, 14, "#216141");
    ellipse(cx - 6, by - 26, 12, 11, light ? "#559643" : "#31884a");
    ellipse(cx + 7, by - 25, 11, 10, light ? "#498739" : "#2a7941");
    ellipse(cx, by - 33, 12, 10, light ? "#74ac48" : "#409953");
    ellipse(cx - 5, by - 36, 5, 3, "#bbe97955");
  }
  function drawBush(x, y, tile) {
    const cx = tileCenter(x),
      cy = y * Config.tileSize + 19;
    ellipse(cx, cy + 9, 12, 4, "#0003");
    ellipse(cx, cy, 13, 10, "#2f8a3e");
    ellipse(cx - 5, cy - 3, 8, 6, "#3da650");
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
  function drawRock(x, y, tile) {
    const cx = tileCenter(x),
      cy = y * Config.tileSize + 20;
    ellipse(cx, cy + 8, 13, 4, "#0003");
    if (!tile.active) {
      ellipse(cx - 5, cy + 6, 4, 3, "#666d78");
      ellipse(cx + 3, cy + 5, 5, 4, "#8993a0");
      return;
    }
    ellipse(cx, cy, 13, 10, "#7b8089");
    ellipse(cx - 3, cy - 3, 8, 5, "#9aa0aa");
  }
  function drawFire(x, y, lit, clock) {
    const cx = tileCenter(x),
      cy = y * Config.tileSize + 20;
    ellipse(cx, cy + 8, 13, 4, "#0003");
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
      ellipse(cx, cy + 2, 8, 3, "#333");
    }
  }

  function drawPlayer(player) {
    const x = player.x,
      y = player.y,
      stride = player.moving ? Math.sin(player.walk * 11) * 3 : 0,
      dir = player.dir;
    ellipse(x, y + 11, 10, 4, "#0004");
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
        ellipse(0, -15, 4, 6, "#ff7919");
        ellipse(0, -14, 2, 4, "#ffe378");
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

  function drawWolf(wolf, clock) {
    const x = wolf.x,
      y = wolf.y,
      face = wolf.face,
      leg = Math.sin(clock * 14) * 2;
    ellipse(x, y + 9, 13, 4, "#0004");
    ctx.fillStyle = "#4d5059";
    ctx.fillRect(x - 9, y + 2 + leg, 3, 7);
    ctx.fillRect(x + 6, y + 2 - leg, 3, 7);
    ellipse(x, y, 14, 8, "#6b6f78");
    ctx.strokeStyle = "#6b6f78";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - face * 13, y - 1);
    ctx.lineTo(x - face * 20, y - 7);
    ctx.stroke();
    ellipse(x + face * 13, y - 4, 7, 6, "#7b7f88");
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

  return { drawTree, drawBush, drawRock, drawFire, drawPlayer, drawWolf };
}
