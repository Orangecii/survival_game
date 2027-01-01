import { drawAdventure, drawLandmarks } from "./Adventure";
import { bloodMoon } from "../features/defense/Defense";
import { maxIntegrity } from "../features/building/Structure";
import { cavernSprite, drawClimate, expeditionHUD } from "./Expedition";
import { Config } from "../config/game.config";
import type { Game } from "../core/Game";
import { drawBuilding, drawBuildPreview } from "../features/building/ui/BuildingRenderer";
import type { Point } from "../utils/math";
import { createCombatRenderer } from "../features/combat/ui/CombatRenderer";
import { drawAnimal } from "../features/enemies/ui/AnimalRenderer";
import { drawPlayer } from "../features/player/ui/PlayerRenderer";
import { Interactions } from "../features/survival/Interactions";
import { createMinimap } from "../ui/Minimap";
import { Tile, tileCenter } from "../world/Tile";
import type { Camera } from "./Camera";
import { context2D } from "./canvas";
import { createLandscape } from "./Landscape";
import { createWorldSprites } from "./WorldSprites";

type Bounds = ReturnType<Camera["visibleTiles"]>;

export function createRenderer(canvas: HTMLCanvasElement, game: Game, camera: Camera) {
  const { columns, rows, tileSize } = Config;
  const { world, player, enemies } = game;
  canvas.width = Config.viewWidth;
  canvas.height = Config.viewHeight;
  const ctx = context2D(canvas);
  const sprites = createWorldSprites(ctx);
  const battle = createCombatRenderer(ctx, game);
  const ground = createLandscape(world);
  const { drawMinimap, drawGuideMap } = createMinimap(world, ground, camera, player, game);

  const darkLayer = document.createElement("canvas");
  darkLayer.width = canvas.width;
  darkLayer.height = canvas.height;
  const darkContext = context2D(darkLayer);

  function drawWater({ left, top, right, bottom }: Bounds) {
    ctx.lineCap = "round";
    ctx.lineWidth = 2;
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const tile = world.tiles[y][x];
        if (tile.type !== Tile.WATER) continue;
        const ripple = (x * 0.618 + y * 0.414 + tile.shade * 5) % 1;
        if (ripple > 0.62) continue;
        const phase = game.clock * 1.6 + x * 1.3 + y * 0.7;
        const bx = x * tileSize + 3 + ripple * 18 + Math.sin(phase) * 3;
        const by = y * tileSize + 7 + ((ripple * 3) % 1) * 18;
        ctx.globalAlpha = 0.55 + Math.sin(phase) * 0.35;
        ctx.fillStyle = tile.edge ? "#d3fff5" : "#b2f7ff";
        ctx.fillRect(Math.floor(bx), Math.floor(by), 5, 2);
        ctx.fillRect(Math.floor(bx) + 5, Math.floor(by) - 2, 4 + Math.floor(ripple * 8), 2);
        ctx.fillRect(Math.floor(bx) + 8, Math.floor(by) + 3, 3, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  function darkness() {
    if (world.cave) return 0.74;
    const h = game.hour;
    if (h >= 20 || h < 5) return 0.72;
    if (h >= 18) return ((h - 18) / 2) * 0.72;
    if (h < 7) return ((7 - h) / 2) * 0.72;
    return 0;
  }
  function drawDarkness() {
    const d = darkness();
    if (d <= 0) return;
    darkContext.globalCompositeOperation = "source-over";
    darkContext.clearRect(0, 0, darkLayer.width, darkLayer.height);
    darkContext.fillStyle =
      bloodMoon(game) && !world.cave ? `rgba(101,3,23,${d})` : `rgba(6,10,38,${d})`;
    darkContext.fillRect(0, 0, darkLayer.width, darkLayer.height);
    darkContext.globalCompositeOperation = "destination-out";
    const light = (x: number, y: number, r: number) => {
      const g = darkContext.createRadialGradient(x, y, r * 0.2, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      darkContext.fillStyle = g;
      darkContext.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const radius = player.inventory.held?.id === "torch" ? 220 : 110;
    light(player.x - camera.x, player.y - camera.y, radius);
    for (const fire of world.fires) {
      if (fire.fuel > 0)
        light(fire.x - camera.x, fire.y - camera.y, 190 + Math.sin(game.clock * 10) * 6);
    }
    ctx.drawImage(darkLayer, 0, 0);
  }

  function drawEntities({ left, top, right, bottom }: Bounds) {
    // Xếp theo tọa độ chân để đối tượng ở gần che đối tượng ở xa.
    const entities = [];
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const tile = world.tiles[y][x];
        const depth = y * tileSize;
        const floor = world.floorAt(x, y);
        if (floor) {
          drawBuilding(ctx, "floor", x, y);
          if (floor.roof)
            entities.push({
              depth: depth + 42,
              draw: () => {
                ctx.save();
                if (
                  Math.hypot(player.x - tileCenter(x), player.y - tileCenter(y)) < 64 ||
                  game.building.mode
                )
                  ctx.globalAlpha = 0.27;
                drawBuilding(ctx, "roof", x, y);
                ctx.restore();
              },
            });
        }
        const structure = world.structureAt(x, y);
        if (structure) {
          entities.push({
            depth: structure.kind === "trap" ? depth : depth + 26,
            draw: () => {
              if (structure.kind === "fire")
                sprites.drawFire(x, y, structure.fire.fuel > 0, game.clock);
              else
                drawBuilding(
                  ctx,
                  structure.kind,
                  x,
                  y,
                  structure.kind === "gate" && structure.open,
                  structure.kind === "plot" || structure.kind === "coop" ? structure : undefined,
                );
              if (structure.level === 2) {
                ctx.fillStyle = "#ffce65";
                ctx.fillRect(tileCenter(x) - 3, depth + 23, 7, 3);
              }
              if (structure.hp < maxIntegrity(structure.level)) {
                ctx.fillStyle = "#293148";
                ctx.fillRect(tileCenter(x) - 12, depth - 3, 24, 4);
                ctx.fillStyle = "#ff784b";
                ctx.fillRect(
                  tileCenter(x) - 12,
                  depth - 3,
                  (24 * structure.hp) / maxIntegrity(structure.level),
                  4,
                );
              }
            },
          });
          continue;
        }
        switch (tile.type) {
          case Tile.PORTAL:
          case Tile.IRON:
          case Tile.CRYSTAL:
            entities.push({
              depth: depth + 26,
              draw: () => cavernSprite(ctx, x, y, tile, world.cave),
            });
            break;
          case Tile.TREE:
            entities.push({
              depth: depth + 30,
              draw: () => sprites.drawTree(x, y, tile, game.clock),
            });
            break;
          case Tile.BUSH:
            entities.push({ depth: depth + 24, draw: () => sprites.drawBush(x, y, tile) });
            break;
          case Tile.ROCK:
            entities.push({ depth: depth + 24, draw: () => sprites.drawRock(x, y, tile) });
            break;
          case Tile.FIRE:
            entities.push({
              depth: depth + 24,
              draw: () => {
                sprites.drawFire(x, y, world.fireLit, game.clock);
                if (game.progress.won) {
                  ctx.fillStyle = "#fff2ac";
                  ctx.fillRect(tileCenter(x) - 2, y * tileSize - 150, 4, 152);
                  ctx.fillStyle = "#ffca6277";
                  ctx.fillRect(tileCenter(x) - 7, y * tileSize - 150, 14, 152);
                }
              },
            });
            break;
        }
      }
    }
    entities.push({
      depth: player.y + 11,
      draw: () => drawPlayer(ctx, player, game.clock, player.sailing && world.onWater(player)),
    });
    for (const drop of game.combat.drops) {
      entities.push({ depth: drop.y, draw: () => battle.drawDrop(drop) });
    }
    for (const animal of enemies.animals) {
      if (animal.hp > 0)
        entities.push({ depth: animal.y + 9, draw: () => drawAnimal(ctx, animal) });
    }
    entities.sort((a, b) => a.depth - b.depth);
    for (const entity of entities) entity.draw();
  }

  function drawHint() {
    if (game.dead) return;
    const target = Interactions.findTarget(game);
    if (!target) return;
    const label = "E · " + target.label;
    ctx.font = "bold 13px system-ui";
    const width = ctx.measureText(label).width + 14;
    const x = Math.max(
      4,
      Math.min(canvas.width - width - 4, tileCenter(target.x) - camera.x - width / 2),
    );
    const y = Math.max(4, target.y * tileSize - camera.y - 30);
    ctx.fillStyle = "#000b";
    ctx.beginPath();
    ctx.roundRect(x, y, width, 22, 6);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(label, x + 7, y + 15);
  }

  function drawMessage() {
    const { text, color, remaining } = game.message;
    if (remaining <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, remaining);
    ctx.font = "bold 15px system-ui";
    const width = ctx.measureText(text).width + 24;
    ctx.fillStyle = "#000a";
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - width / 2, canvas.height - 72, width, 30, 8);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.fillText(text, canvas.width / 2, canvas.height - 52);
    ctx.restore();
  }

  function draw(
    options: { map: boolean; weather: boolean; tracker: boolean },
    preview: Point | null,
  ) {
    const bounds = camera.visibleTiles();

    // Chỉ dịch phần thế giới. Ánh sáng, bản đồ nhỏ và chữ dùng tọa độ màn hình.
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(ground, 0, 0, columns * tileSize, rows * tileSize);
    drawWater(bounds);
    drawLandmarks(ctx, game);
    drawEntities(bounds);
    drawAdventure(ctx, game);
    battle.effects();
    ctx.restore();

    drawDarkness();
    if (options.weather) drawClimate(ctx, game);
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    battle.indicators();
    if (preview) drawBuildPreview(ctx, game, preview);
    ctx.restore();
    battle.hud();
    expeditionHUD(ctx, game, options.tracker);
    if (options.map && !preview) drawMinimap(ctx);
    if (!preview) drawHint();
    drawMessage();
  }

  return { draw, drawGuideMap };
}
