import { CombatConfig } from "../../../config/combat.config";

import type { Game } from "../../../core/Game";
import { Items } from "../../../data/items";
import { Weapons } from "../../../data/weapons";
import { ellipse } from "../../../rendering/canvas";
import type { Point } from "../../../utils/math";
import { equippedWeapon } from "../WeaponSystem";

export function createCombatRenderer(ctx: CanvasRenderingContext2D, game: Game) {
  const { combat, player, enemies } = game;

  function drawDrop(drop: Point) {
    ctx.save();
    ctx.translate(drop.x, drop.y + Math.sin(game.clock * 3) * 2);
    ellipse(ctx, 0, 4, 13, 5, "#14293055");
    ellipse(ctx, 0, -3, 10, 9, "#673c28");
    ellipse(ctx, 0, -4, 8, 7, "#c78745");
    ctx.fillStyle = "#ffe293";
    ctx.fillRect(-2, -12, 4, 15);
    ctx.fillRect(-7, -10, 14, 2);
    ctx.restore();
  }

  function drawWeapon() {
    const { swing } = combat;
    const dir = swing || player.dir;
    const id = swing?.id || equippedWeapon(player);
    ctx.save();
    ctx.translate(player.x, player.y - 3);
    ctx.rotate(Math.atan2(dir.y, dir.x));
    const phase = swing ? Math.sin((Math.PI * swing.time) / CombatConfig.swingDuration) : 0;
    if (id === "spear") {
      ctx.translate(phase * 29, 0);
      ctx.fillStyle = "#754327";
      ctx.fillRect(-8, -2, 35, 4);
      ctx.fillStyle = "#f6ce83";
      ctx.fillRect(-8, -2, 35, 1);
      ctx.fillStyle = "#e9f8ff";
      ctx.beginPath();
      ctx.moveTo(24, -5);
      ctx.lineTo(36, 0);
      ctx.lineTo(24, 5);
      ctx.fill();
    } else if (id === "sword") {
      ctx.rotate(phase * 1.5 - 0.6);
      ctx.fillStyle = "#885028";
      ctx.fillRect(4, -2, 11, 4);
      ctx.fillStyle = "#ffcd62";
      ctx.fillRect(13, -7, 4, 14);
      ctx.fillStyle = "#c8e8fc";
      ctx.beginPath();
      ctx.moveTo(17, -3);
      ctx.lineTo(45, -3);
      ctx.lineTo(52, 0);
      ctx.lineTo(45, 3);
      ctx.lineTo(17, 3);
      ctx.fill();
      ctx.fillStyle = "#6f94aa";
      ctx.fillRect(18, 0, 27, 2);
    } else if (id === "bow") {
      ctx.beginPath();
      ctx.moveTo(10, -14);
      ctx.quadraticCurveTo(28, 0, 10, 14);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#965632";
      ctx.stroke();
      ctx.lineTo(5 - phase * 6, 0);
      ctx.closePath();
      ctx.strokeStyle = "#ffe5b9";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (swing && id !== "bow") {
      ctx.strokeStyle = "rgba(255,247,191," + phase * 0.9 + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, Weapons[id].reach * 0.82, -1.05, 1.05 - phase * 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  function effects() {
    drawWeapon();
    for (const arrow of combat.arrows) {
      ctx.save();
      ctx.translate(arrow.x, arrow.y - 3);
      ctx.rotate(Math.atan2(arrow.dy, arrow.dx));
      ctx.fillStyle = "#ffe3a7";
      ctx.fillRect(-18, -1, 17, 2);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(-4, -3);
      ctx.lineTo(3, 0);
      ctx.lineTo(-4, 3);
      ctx.fill();
      ctx.restore();
    }
    if (combat.dashing > 0) {
      ellipse(ctx, player.x, player.y, 17, 14, "#b8edff77");
    }
    if (combat.hurt > 0) ellipse(ctx, player.x, player.y - 4, 14, 17, "#ff644b66");
  }

  function indicators() {
    ctx.save();
    ctx.font = "bold 12px system-ui";
    ctx.textAlign = "center";
    for (const a of enemies.animals) {
      if (a.hp <= 0) continue;
      if (a.warning > 0) {
        ctx.strokeStyle = "#ffbc76";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(
          a.x,
          a.y,
          a.kind === "guardian" ? CombatConfig.guardianReach : CombatConfig.biteReach,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.fillStyle = "#ff694532";
        ctx.fill();
        ellipse(ctx, a.x, a.y - 35, 9, 9, "#c83e2c");
        ctx.fillStyle = "#fff";
        ctx.fillText("!", a.x, a.y - 31);
      }
      if (a.hp === a.maxHp && a.alert <= 0) continue;
      ctx.fillStyle = "#14212b";
      ctx.fillRect(a.x - 17, a.y - 24, 34, 6);
      ctx.fillStyle = a.kind === "rabbit" ? "#f5c668" : "#fa6b50";
      ctx.fillRect(a.x - 16, a.y - 23, (32 * a.hp) / a.maxHp, 4);
    }
    for (const p of combat.popups) {
      ctx.globalAlpha = Math.min(1, p.time * 4);
      const y = p.y - 30 - (CombatConfig.popupDuration - p.time) * 34;
      ctx.strokeStyle = "#152338";
      ctx.lineWidth = 3;
      ctx.strokeText(p.text, p.x, y);
      ctx.fillStyle = p.player ? "#ff927d" : "#ffe7a1";
      ctx.fillText(p.text, p.x, y);
    }
    ctx.restore();
  }

  function hud() {
    const id = equippedWeapon(player);
    const bag = player.inventory;
    const name = id === "fist" ? "Tay không" : Items[id].name;
    const title = id === "bow" ? name + " · " + bag.count("arrow") + " tên" : name;
    ctx.save();
    ctx.font = "600 12px system-ui";
    ctx.fillStyle = "#101e2cdd";
    ctx.beginPath();
    ctx.roundRect(12, 12, 184, 35, 9);
    ctx.fill();
    ctx.fillStyle = "#ffd68e";
    ctx.fillText("J", 23, 33);
    ctx.fillStyle = "#fff";
    ctx.fillText(title, 38, 33);
    ctx.fillStyle = "#96dfd2";
    ctx.fillText("K", 142, 33);
    ctx.fillStyle = "#fff";
    ctx.fillText("Né", 158, 33);
    ctx.fillStyle = "#ffcb75";
    ctx.fillRect(21, 40, 104 * (1 - combat.cooldown / (combat.delay || 1)), 2);
    ctx.fillStyle = "#74d6ba";
    ctx.fillRect(139, 40, 44 * (1 - combat.dodgeCooldown / CombatConfig.dodgeCooldown), 2);
    const armor = bag.slots.find((s) => s?.id === "armor");
    if (armor) {
      ctx.fillStyle = "#101e2cdd";
      ctx.beginPath();
      ctx.roundRect(12, 51, 106, 23, 7);
      ctx.fill();
      ctx.fillStyle = "#f4d19e";
      ctx.fillText("Giáp " + armor.durability + "/" + Items.armor.durability, 23, 67);
    }
    ctx.restore();
  }

  return { drawDrop, effects, indicators, hud };
}
